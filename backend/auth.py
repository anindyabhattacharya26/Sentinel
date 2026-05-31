from fastapi import APIRouter, HTTPException, status
from pydantic import BaseModel, EmailStr
from passlib.context import CryptContext
from database import users_collection

router = APIRouter(prefix="/auth", tags=["Authentication"])

# Password hashing
pwd_context = CryptContext(schemes=["argon2"], deprecated="auto")


# Pydantic models
class SignupModel(BaseModel):
    name: str
    username: str
    email: EmailStr
    password: str
    confirmPassword: str


class LoginModel(BaseModel):
    username: str
    password: str


# Helper functions
def hash_password(password: str):
    password_bytes = password.encode('utf-8')[:72]
    return pwd_context.hash(password_bytes)


def verify_password(plain, hashed):
    plain_bytes = plain.encode('utf-8')[:72]
    return pwd_context.verify(plain_bytes, hashed)



# Signup route
@router.post("/signup")
def signup(user: SignupModel):
    #Check if username already exists
    existing_user = users_collection.find_one({"username": user.username})
    if existing_user:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Username already taken. Please choose another."
        )

    #Check if passwords match
    if user.password != user.confirmPassword:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Passwords do not match."
        )

    #Hash password
    hashed_password = hash_password(user.password)

    #Create user document
    new_user = {
        "name": user.name,
        "username": user.username,
        "email": user.email,
        "password": hashed_password,
    }

    #Insert into MongoDB
    users_collection.insert_one(new_user)

    return {"message": "User registered successfully ✅"}

#Login route
@router.post("/login")
def login(user: LoginModel):
    #Find user by username
    existing_user = users_collection.find_one({"username": user.username})
    if not existing_user:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid username or password."
        )

    #Verify password
    if not verify_password(user.password, existing_user["password"]):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid username or password."
        )

    return {"message": "Login successful ✅", "username": user.username}

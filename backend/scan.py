# scan.py
from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
import nmap
import re
import socket
from typing import Optional

router = APIRouter(prefix="/scan", tags=["Network Scan"])

class ScanRequest(BaseModel):
    target: str  # e.g. "192.168.1.1", "192.168.1.1:8080", "192.168.1.0/24"

# simple IPv4 validator
_ip_re = re.compile(r'^(?:\d{1,3}\.){3}\d{1,3}$')
_port_re = re.compile(r'^[0-9,\-]+$')  # 22,80,443,8000-9000

def is_valid_ipv4(ip: str) -> bool:
    if not _ip_re.match(ip):
        return False
    parts = ip.split('.')
    return all(0 <= int(p) <= 255 for p in parts)

@router.post("/")
def perform_scan(request: ScanRequest):
    target_raw = request.target.strip()
    if not target_raw:
        raise HTTPException(status_code=400, detail="target is required")

    # parse host:port if provided
    host = target_raw
    ports_arg: Optional[str] = None
    if ":" in target_raw and not "/" in target_raw:  # avoid splitting CIDR x.x.x.x/24
        # allow "host:port" or "host:port1,port2-3000"
        parts = target_raw.rsplit(":", 1)
        host = parts[0]
        ports_arg = parts[1]

    # basic validation
    if "/" in host:
        # CIDR - allow as-is
        pass
    else:
        if not is_valid_ipv4(host) and host.lower() not in ("localhost", "127.0.0.1"):
            # try to resolve hostname
            try:
                socket.gethostbyname(host)
            except Exception:
                raise HTTPException(status_code=400, detail=f"Invalid host: {host}")

    if ports_arg:
        if not _port_re.match(ports_arg):
            raise HTTPException(status_code=400, detail="Invalid port format. Use numbers, commas and hyphens only, e.g. 22,80,8000-8100")
        ports_flag = ports_arg
    else:
        ports_flag = None  # means nmap default/top-ports

    # choose scan type: use -sT (TCP connect) which works without root
    # If you want SYN scan (-sS) you must run this service as root and change scan_args below.
    scan_args = "-sT -sV -Pn -T4"  # TCP connect + version detection, no ping, faster timing
    if ports_flag:
        scan_args = f"-p {ports_flag} {scan_args}"

    try:
        nm = nmap.PortScanner()
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"python-nmap init failed: {str(e)}")

    try:
        # note: nm.scan() supports hosts (can be single ip, range, cidr) and ports via arguments or ports param
        nm.scan(hosts=host, arguments=scan_args)
    except Exception as e:
        # surface a helpful error (nmap binary error, permission issue, malformed args)
        raise HTTPException(status_code=500, detail=f"nmap execution failed: {str(e)}")

    result = {}
    try:
        hosts = nm.all_hosts()
        if not hosts:
            # maybe no results, still return empty structure
            return {"success": True, "data": {}}

        for h in hosts:
            host_state = nm[h].state() if 'state' in nm[h] else 'unknown'
            host_info = {"state": host_state, "protocols": {}}

            for proto in nm[h].all_protocols():
                ports = nm[h][proto].keys()
                proto_list = []
                for p in sorted(ports):
                    port_data = nm[h][proto][p]
                    proto_list.append({
                        "port": int(p),
                        "state": port_data.get("state"),
                        "service": port_data.get("name"),
                        "product": port_data.get("product"),
                        "version": port_data.get("version"),
                        "extrainfo": port_data.get("extrainfo"),
                    })
                host_info["protocols"][proto] = proto_list

            result[h] = host_info

        return {"success": True, "data": result}

    except Exception as e:
        raise HTTPException(status_code=500, detail=f"failed parsing nmap results: {str(e)}")

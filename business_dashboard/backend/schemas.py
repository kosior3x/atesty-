from pydantic import BaseModel
from datetime import datetime
from typing import Optional, List

class VehicleBase(BaseModel):
    name: str
    type: str
    lat: float
    lng: float
    speed: float
    fuel: float
    status: str

class Vehicle(VehicleBase):
    id: int
    class Config:
        from_attributes = True

class PlantAreaBase(BaseModel):
    name: str
    temperature: float
    humidity: float
    light: float
    health: float
    status: str

class PlantArea(PlantAreaBase):
    id: int
    class Config:
        from_attributes = True

class LogBase(BaseModel):
    message: str
    level: str

class Log(LogBase):
    id: int
    timestamp: datetime
    class Config:
        from_attributes = True

class SetpointBase(BaseModel):
    name: str
    value: float
    unit: str

class Setpoint(SetpointBase):
    id: int
    class Config:
        from_attributes = True

class SetpointUpdate(BaseModel):
    value: float

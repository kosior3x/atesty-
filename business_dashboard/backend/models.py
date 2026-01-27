from sqlalchemy import Column, Integer, String, Float, DateTime
from datetime import datetime
from .database import Base

class Vehicle(Base):
    __tablename__ = "vehicles"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String)
    type = Column(String) # 'train', 'car'
    lat = Column(Float)
    lng = Column(Float)
    speed = Column(Float)
    fuel = Column(Float)
    status = Column(String)

class PlantArea(Base):
    __tablename__ = "plant_areas"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String)
    temperature = Column(Float)
    humidity = Column(Float)
    light = Column(Float)
    health = Column(Float)
    status = Column(String)

class Log(Base):
    __tablename__ = "logs"

    id = Column(Integer, primary_key=True, index=True)
    timestamp = Column(DateTime, default=datetime.utcnow)
    message = Column(String)
    level = Column(String) # 'INFO', 'WARNING', 'ERROR'

class Setpoint(Base):
    __tablename__ = "setpoints"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, unique=True)
    value = Column(Float)
    unit = Column(String)

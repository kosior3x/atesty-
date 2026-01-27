import random
import time
import asyncio
from sqlalchemy.orm import Session
import models
import database

# Toruń area
TORUN_LAT = 53.0138
TORUN_LNG = 18.5984

def init_data(db: Session):
    if db.query(models.Vehicle).count() == 0:
        vehicles = [
            models.Vehicle(name="Pociąg IC Kopernik", type="train", lat=TORUN_LAT, lng=TORUN_LNG, speed=0, fuel=100, status="W trasie"),
            models.Vehicle(name="Dostawca A", type="car", lat=TORUN_LAT+0.01, lng=TORUN_LNG+0.01, speed=0, fuel=100, status="Dostawa"),
            models.Vehicle(name="Dostawca B", type="car", lat=TORUN_LAT-0.01, lng=TORUN_LNG-0.01, speed=0, fuel=100, status="Oczekiwanie"),
        ]
        db.add_all(vehicles)

    if db.query(models.PlantArea).count() == 0:
        areas = [
            models.PlantArea(name="Szklarnia Alfa", temperature=22.5, humidity=60.0, light=800, health=95.0, status="OK"),
            models.PlantArea(name="Sektor Beta", temperature=21.0, humidity=55.0, light=750, health=92.0, status="OK"),
            models.PlantArea(name="Laboratorium", temperature=24.0, humidity=50.0, light=900, health=98.0, status="Optymalny"),
        ]
        db.add_all(areas)

    if db.query(models.Setpoint).count() == 0:
        setpoints = [
            models.Setpoint(name="Temp. docelowa - Flora", value=22.0, unit="°C"),
            models.Setpoint(name="Wilgotność docelowa", value=55.0, unit="%"),
        ]
        db.add_all(setpoints)

    db.commit()

async def run_simulation():
    while True:
        db = database.SessionLocal()
        try:
            # Update vehicles
            vehicles = db.query(models.Vehicle).all()
            for v in vehicles:
                v.lat += random.uniform(-0.0005, 0.0005)
                v.lng += random.uniform(-0.0005, 0.0005)
                v.speed = random.uniform(40, 90) if v.status != "Oczekiwanie" else 0
                v.fuel -= random.uniform(0.01, 0.05)
                if v.fuel < 10: v.fuel = 100 # Reset for simulation

            # Update plants
            target_temp = db.query(models.Setpoint).filter(models.Setpoint.name == "Temp. docelowa - Flora").first()
            areas = db.query(models.PlantArea).all()
            for a in areas:
                if target_temp:
                    # Gradually move towards target temp
                    diff = target_temp.value - a.temperature
                    a.temperature += diff * 0.1 + random.uniform(-0.1, 0.1)
                else:
                    a.temperature += random.uniform(-0.2, 0.2)

                a.humidity += random.uniform(-0.5, 0.5)
                a.health = max(0, min(100, a.health + random.uniform(-0.1, 0.1)))

            # Random logs
            if random.random() < 0.1:
                new_log = models.Log(message=f"System update: {random.choice(['Vehicle positions synced', 'Flora metrics stable', 'Sensor heartbeat OK'])}", level="INFO")
                db.add(new_log)

            db.commit()
        except Exception as e:
            print(f"Simulation error: {e}")
        finally:
            db.close()
        await asyncio.sleep(2)

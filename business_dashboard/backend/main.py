from fastapi import FastAPI, Depends, HTTPException, BackgroundTasks
from sqlalchemy.orm import Session
from typing import List
import asyncio
import models
import schemas
import database
import simulation

models.Base.metadata.create_all(bind=database.engine)

app = FastAPI(title="Business Dashboard API")

from fastapi.middleware.cors import CORSMiddleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.on_event("startup")
async def startup_event():
    db = database.SessionLocal()
    simulation.init_data(db)
    db.close()
    asyncio.create_task(simulation.run_simulation())

@app.get("/vehicles", response_model=List[schemas.Vehicle])
def get_vehicles(db: Session = Depends(database.get_db)):
    return db.query(models.Vehicle).all()

@app.get("/plants", response_model=List[schemas.PlantArea])
def get_plants(db: Session = Depends(database.get_db)):
    return db.query(models.PlantArea).all()

@app.get("/logs", response_model=List[schemas.Log])
def get_logs(limit: int = 50, db: Session = Depends(database.get_db)):
    return db.query(models.Log).order_by(models.Log.id.desc()).limit(limit).all()

@app.get("/setpoints", response_model=List[schemas.Setpoint])
def get_setpoints(db: Session = Depends(database.get_db)):
    return db.query(models.Setpoint).all()

@app.put("/setpoints/{setpoint_id}", response_model=schemas.Setpoint)
def update_setpoint(setpoint_id: int, update: schemas.SetpointUpdate, db: Session = Depends(database.get_db)):
    db_setpoint = db.query(models.Setpoint).filter(models.Setpoint.id == setpoint_id).first()
    if not db_setpoint:
        raise HTTPException(status_code=404, detail="Setpoint not found")

    db_setpoint.value = update.value
    db.add(models.Log(message=f"Zmiana setpointu {db_setpoint.name} na {update.value}", level="INFO"))
    db.commit()
    db.refresh(db_setpoint)
    return db_setpoint

@app.post("/ai/report")
async def generate_ai_report(db: Session = Depends(database.get_db)):
    # Simulating AI report generation
    vehicles = db.query(models.Vehicle).count()
    plants = db.query(models.PlantArea).all()
    avg_health = sum(p.health for p in plants) / len(plants) if plants else 0

    report = f"Raport Systemowy Gemini:\n"
    report += f"- Monitorowana flota: {vehicles} jednostek w rejonie Torunia.\n"
    report += f"- Średni stan zdrowia flory: {avg_health:.1f}%.\n"
    report += f"- Zalecenia: Wszystkie systemy w normie. Zoptymalizowano trasy dla Dostawcy A."

    return {"report": report}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)

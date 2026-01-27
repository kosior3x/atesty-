# System Monitoringu Biznesowego - Toruń

Zaawansowany pulpit nawigacyjny integrujący monitoring floty pojazdów, parametry środowiskowe roślin (Flora) oraz sterowanie systemami IoT.

## Główne Funkcje

- **Monitorowanie Floty**: Śledzenie w czasie rzeczywistym pojazdów (pociąg, samochód) na mapie Torunia z wykorzystaniem biblioteki Leaflet.
- **System Flora**: Monitoring sensorów (temperatura, wilgotność, nasłonecznienie) w sektorach uprawnych wraz z wykresami trendów.
- **Sterowniki IoT**: Panel sterowania pozwalający na zdalną zmianę nastaw temperatury i wilgotności, które wpływają na logikę automatyzacji w czasie rzeczywistym.
- **Raporty AI (Gemini)**: Integracja z modelem AI do generowania podsumowań statusu biznesowego na podstawie bieżących danych z systemu.

## Architektura

- **Backend**: FastAPI, SQLite (SQLAlchemy), Pydantic. Zawiera silnik symulacji generujący dynamiczne dane.
- **Frontend**: React, Vite, Tailwind CSS, Recharts, Lucide Icons, Leaflet.

## Instrukcja Uruchomienia

### Wymagania
- Python 3.x
- Node.js i npm

### Instalacja i Uruchomienie

1. **Backend**:
   ```bash
   cd business_dashboard/backend
   pip install -r requirements.txt
   python main.py
   ```
   Backend będzie dostępny pod adresem: `http://localhost:8000`

2. **Frontend**:
   ```bash
   cd business_dashboard/frontend
   npm install
   npm run dev
   ```
   Frontend będzie dostępny pod adresem: `http://localhost:5173`

## Logika Biznesowa
System symuluje realistyczne dryfty parametrów oraz ruch pojazdów po współrzędnych geograficznych Torunia. Dane są zapisywane w lokalnej bazie danych `business.db`.

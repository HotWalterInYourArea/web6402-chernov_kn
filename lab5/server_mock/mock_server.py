from fastapi import FastAPI
import uvicorn
app = FastAPI()

@app.get("/beavers/table")
async def get_items():
    return [{"species": "Обыкновенный бобр", "area": "Евразия", "mass": "до 30 кг", "body_length": "до 1 м"},
             {"species": "Канадский бобр", "area": "Сев. Америка", "mass": "до 32 кг", "body_length": "до 1,1 м"},
             {"species": "Речной бобр", "area": "Европа, Азия", "mass": "до 25 кг", "body_length": "до 0,9 м"},
             {"species": "Горный бобр", "area": "Сев. Америка", "mass": "до 28 кг", "body_length": "до 1 м"}]

@app.post("/beavers/form")
async def post_form():
    print("Recieved form from frontend")
    return

if __name__ == "__main__":
    uvicorn.run("mock_server:app", host="127.0.0.1", port=8000, reload=True)
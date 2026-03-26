from fastapi import APIRouter

from app.agents.data_collector import data_collector_agent
from app.agents.quality_agent import quality_agent
from app.agents.training_agent import training_agent

router = APIRouter(prefix="/agents", tags=["Autonomous Agents"])


@router.post("/collect")
async def run_collection() -> dict:
    return data_collector_agent.collect()


@router.post("/train")
async def run_training() -> dict:
    return training_agent.train_and_evaluate()


@router.get("/quality")
async def quality_status() -> dict:
    return quality_agent.monitor()

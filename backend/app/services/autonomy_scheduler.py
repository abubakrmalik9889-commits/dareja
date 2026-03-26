from apscheduler.schedulers.background import BackgroundScheduler

from app.agents.data_collector import data_collector_agent
from app.agents.quality_agent import quality_agent
from app.agents.training_agent import training_agent

scheduler = BackgroundScheduler(timezone="UTC")


def start_scheduler() -> None:
    if scheduler.running:
        return

    scheduler.add_job(data_collector_agent.collect, "interval", minutes=30, id="collect-job", replace_existing=True)
    scheduler.add_job(quality_agent.monitor, "interval", minutes=15, id="quality-job", replace_existing=True)
    scheduler.add_job(training_agent.train_and_evaluate, "cron", hour=2, id="train-job", replace_existing=True)
    scheduler.start()


def stop_scheduler() -> None:
    if scheduler.running:
        scheduler.shutdown(wait=False)

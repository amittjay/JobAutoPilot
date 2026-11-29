import logging

def get_logger(name="JobAutoPilot"):
    logging.basicConfig(
        level=logging.INFO,
        format="%(asctime)s | %(levelname)s | %(name)s | %(message)s",
        handlers=[
            logging.StreamHandler(),
            logging.FileHandler("jobautopilot.log", encoding="utf-8")
        ]
    )
    return logging.getLogger(name)
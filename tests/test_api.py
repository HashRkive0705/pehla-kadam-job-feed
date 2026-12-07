from fastapi.testclient import TestClient

from jobfeed.api import app
from jobfeed.feed import is_fresher

client = TestClient(app)


def test_jobs_combines_filters_and_orders_deduplicated_results():
    response = client.get("/jobs", params={"city": "bAnGaLoRe", "q": "aNaL"})
    assert response.status_code == 200
    assert response.headers["content-type"] == "application/json"
    jobs = response.json()
    assert jobs
    assert all(job["city"] == "Bengaluru" for job in jobs)
    assert all("anal" in job["title"].casefold() and is_fresher(job) for job in jobs)
    assert len({(job["company"].casefold(), job["title"].casefold()) for job in jobs}) == len(jobs)
    dates = [job["posted_on"] for job in jobs]
    assert dates == sorted(dates, reverse=True)
    assert jobs == client.get("/jobs", params={"city": "Bengaluru", "q": "anal"}).json()


def test_jobs_defaults_to_freshers_and_accepts_boolean_override():
    default = client.get("/jobs")
    all_levels = client.get("/jobs", params={"fresher_only": "false"})
    assert default.status_code == all_levels.status_code == 200
    assert default.json()
    assert all(is_fresher(job) for job in default.json())
    assert any(not is_fresher(job) for job in all_levels.json())
    assert client.get("/jobs", params={"fresher_only": "maybe"}).status_code == 422


def test_jobs_returns_empty_json_array():
    response = client.get("/jobs", params={"city": "Unknown"})
    assert response.status_code == 200
    assert response.json() == []


def test_swagger_and_openapi_are_available():
    assert "Swagger UI" in client.get("/docs").text
    schema = client.get("/openapi.json").json()
    parameters = schema["paths"]["/jobs"]["get"]["parameters"]
    assert {parameter["name"] for parameter in parameters} == {"city", "q", "fresher_only"}

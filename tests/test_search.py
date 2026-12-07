from copy import deepcopy

import pytest

from jobfeed.feed import dedupe, fresher_feed, min_years, search


@pytest.fixture
def jobs():
    older = {
        "id": "older",
        "company": "Acme",
        "title": "Data Analyst",
        "city": "Bengaluru",
        "experience": "0-2 yrs",
        "posted_on": "2026-11-01",
        "url": "https://example.com/jobs/1",
    }
    return [
        older,
        dict(older, id="other-company", company="Other", posted_on="2026-11-03"),
        dict(older, id="other-city", city="PUNE", posted_on="2026-11-07"),
        dict(older, id="other-title", title="Backend Engineer", posted_on="2026-11-08"),
        dict(older, id="newer", company="ACME", title="DATA ANALYST",
             city="BANGALORE", posted_on="2026-11-05"),
        dict(older, id="senior", experience="5+ years", posted_on="2026-11-09"),
    ]


@pytest.mark.parametrize("city", ["  BaNgAlOrE ", "bEnGaLuRu"])
def test_search_combines_alias_and_partial_title_filters(jobs, city):
    results = search(jobs, city=city, role_contains="  aNaL ")
    assert [job["id"] for job in results] == ["newer", "other-company"]
    assert [job["city"] for job in results] == ["Bengaluru", "Bengaluru"]


def test_search_includes_experienced_jobs_when_requested(jobs):
    results = search(jobs, city="Bangalore", role_contains="analyst", fresher_only=False)
    assert [job["id"] for job in results] == ["senior", "other-company"]


def test_search_defaults_and_does_not_mutate_input(jobs):
    original = deepcopy(jobs)
    results = search(jobs)
    assert [job["id"] for job in results] == [
        "other-title", "other-city", "newer", "other-company"
    ]
    assert jobs == original
    results[0]["title"] = "Changed"
    assert jobs == original


def test_search_empty_and_blank_filters(jobs):
    assert search([]) == []
    assert search(jobs, city="Unknown") == []
    assert search(jobs, role_contains="Unknown") == []
    assert search(jobs, city=" ", role_contains=" ") == search(jobs)


def test_dedupe_keeps_first_across_alias_and_case(jobs):
    assert dedupe([jobs[0], jobs[4]]) == [jobs[0]]


def test_min_years_takes_numeric_minimum():
    assert min_years("10 or 2 years") == 2
    assert min_years("Internship") == 0
    assert min_years("Unspecified") is None


def test_fresher_feed_keeps_eligible_duplicate_after_senior(jobs):
    older, _, _, _, newer, senior = jobs
    assert fresher_feed([senior, older, newer]) == [older]

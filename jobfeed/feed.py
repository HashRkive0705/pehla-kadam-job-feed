"""Clean and search the bundled job feed."""

import json
import re

CITY_ALIASES = {
    "bangalore": "Bengaluru",
    "gurgaon": "Gurugram",
    "delhi": "New Delhi",
    "navi mumbai": "Mumbai",
}


def load(path="data/jobs.json"):
    with open(path, encoding="utf-8") as f:
        return json.load(f)


def normalize_city(city):
    city = city.strip().casefold()
    return CITY_ALIASES.get(city, city.title())


def min_years(experience):
    """Smallest number of years a post accepts. 'Fresher'/'Internship' = 0."""
    experience = experience.casefold()
    if "fresher" in experience or "intern" in experience:
        return 0
    return min(map(int, re.findall(r"\d+", experience)), default=None)


def is_fresher(job):
    """A post is for freshers if it accepts 0 or 1 years."""
    years = min_years(job["experience"])
    return years is not None and years <= 1


def dedupe(jobs):
    """Keep the first post for each company, title and normalized city."""
    seen = set()
    unique = []
    for job in jobs:
        key = (
            job["company"].casefold(),
            job["title"].casefold(),
            normalize_city(job["city"]).casefold(),
        )
        if key not in seen:
            seen.add(key)
            unique.append(job)
    return unique


def fresher_feed(jobs):
    eligible = (job for job in jobs if is_fresher(job))
    return [
        dict(job, city=normalize_city(job["city"]))
        for job in dedupe(eligible)
    ]


def search(jobs, city=None, role_contains=None, fresher_only=True):
    """Return normalized copies, keeping the newest matching post per job."""
    city_filter = normalize_city(city).casefold() if city else ""
    title_filter = (role_contains or "").strip().casefold()
    matches = []
    for job in jobs:
        normalized_city = normalize_city(job["city"])
        if city_filter and normalized_city.casefold() != city_filter:
            continue
        if title_filter and title_filter not in job["title"].casefold():
            continue
        if fresher_only and not is_fresher(job):
            continue
        matches.append(dict(job, city=normalized_city))

    # The dataset uses ISO YYYY-MM-DD strings, which sort chronologically.
    matches.sort(key=lambda job: job["posted_on"], reverse=True)
    return dedupe(matches)

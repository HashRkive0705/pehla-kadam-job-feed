# Implementation notes
- Alias lookup compared stripped city strings against lowercase keys, so mixed-case aliases missed.
- Experience parsing used the last number, which excluded eligible ranges such as 0-2 years.
- Duplicate keys used raw company, title and city strings. They now ignore case and use canonical cities.
- Both feeds filter eligibility before deduplication. Search keeps the newest matching rows and returns copies.
- FastAPI serves the bundled JSON through /jobs and generates Swagger UI at /docs.
- Duplicate matching can merge distinct openings with the same company, title and city.
- The feed expects the bundled schema and ISO dates. Experience parsing covers its simple year-based phrases.
- Pehla Kadam is an optional local frontend demo. The official submission remains the backend track.
- The Docker build serves the optional React demo and the API from one origin.

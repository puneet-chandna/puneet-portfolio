---
title: I rewrote Requests in Rust, and your Python code stays the same
description: Requests Native puts one Rust HTTP engine behind Python’s import requests and a standalone Rust client. It’s typically faster than the original from both, and 3,405 tests keep its behaviour honest.
date: 2026-12-30
figure: race
---

I wanted to see how far `import requests` could go if everything underneath it were Rust. [Requests Native](https://github.com/puneet-chandna/requests-native) is the result: one HTTP engine, used by both a replacement for the Python library and a native Rust client.

From Python, nothing changes:

```python
import requests

with requests.Session() as session:
    response = session.get("https://httpbin.org/get", timeout=10)
    print(response.json())
```

From Rust, you use the same engine directly, async or blocking:

```rust
use requests_native::blocking::Client;

let client = Client::new()?;
let response = client.get("https://httpbin.org/get").send()?;
println!("{}", response.text()?);
```

Connection pooling, timeouts, proxies, TLS settings and streaming are all in there. It's live [on PyPI](https://pypi.org/project/requests-native/) and [on crates.io](https://crates.io/crates/requests-native).

## Benchmarks

I ran 16 workloads against the original Requests: small and large replies, new and reused connections, one request at a time and four at once. Each ran five times, against a server on the same machine, so the numbers show the library and not the network.

| Client | Median speedup | Best speedup | Peak requests/s |
|---|---:|---:|---:|
| Python | 1.20× | 2.33× | 3,195 |
| Rust, async | 3.25× | 11.35× | 20,216 |
| Rust, blocking | 3.50× | 11.53× | 17,557 |

{{figure race | Each bar moves at its median speed.}}

In Python, reusing a `Session` is **1.26 to 1.64 times** as fast as the original. Opening a new connection for every request comes out about even. Over a real network, more of each request is spent waiting, so the gains shrink.

The numbers are from 1.1.1, and 1.1.2 runs the same code. The [raw data is on the release](https://github.com/puneet-chandna/requests-native/releases/tag/v1.1.1) if you want to check my maths.

## One thread is enough

In 1.0, the blocking Rust client handed each request to a worker thread and waited for the reply. Now the calling thread does the work itself. A small request on a reused connection went from **34 µs to 14 µs**, with about half the memory allocated.

{{figure handoff | One small request at a time, on one connection. The time per request is measured. How 1.0 splits it between the two threads is drawn to show the idea.}}

## HTTP wasn't the hard part

Matching fifteen years of Python habits was. People register hooks that swap the response object, stop streaming downloads halfway, and patch the library's internals in tests:

```python
requests.adapters.HTTPAdapter.send = my_send
```

If Rust silently skips `my_send`, the library is broken. So every request from Python is checked first. Standard sessions take the Rust fast path, and so do ordinary hooks. Custom adapters and patched methods fall back to Python, before anything is sent.

{{figure roads | Six requests and the path each one takes in version 1.1.2.}}

You don't configure any of this. There are two known gaps, both in [the README](https://github.com/puneet-chandna/requests-native#compatibility-and-development). The one to watch: tools that patch Python's `socket` module won't see requests that go through Rust.

## Requests 2.34.2 as the answer key

I took the idea from [the post about rewriting Bun in Rust](https://bun.com/blog/bun-in-rust), and set up three things before writing the implementation:

- **A frozen original.** Requests 2.34.2, pinned and left alone. Tests send the same request through both libraries and compare the replies, the errors and the order things happen in.
- **A compatibility list.** All 366 entries of the public API, each with what has to stay the same.
- **An ownership map.** 106 rows on who owns each object across the Python and Rust boundary, and when it is released.

{{figure answers | Real answers from Requests 2.34.2 and Requests Native. The mismatch is from my first beta, and 1.1.2 matches on every row.}}

I used Codex, with one agent writing and two reviewing each large piece against the frozen copy. Nobody had to argue about what looked right, because 2.34.2 settled it. Today **3,405 Python tests** pass, most of them comparing the two.

## Shrinking the cost of crossing into Rust

My first beta took **33 ms** for a small local request from Python. It now takes **under 0.5 ms**, which is faster than the original on a reused connection. Four changes did most of that:

- **Same thread.** Python used to check on Rust at fixed intervals. Now the request runs on the calling thread, and Ctrl+C still works.
- **Cheap patch checks.** The library remembers the exact objects it verified, so looking for patches is mostly comparing pointers.
- **Cached preparation.** Parsed URLs and proxy settings are kept until they change.
- **Direct reads.** When the size of a reply is known, it's read straight into the Python `bytes` object.

## Try it

For Rust:

```bash
cargo add requests-native
```

For Python 3.10 or newer, in a fresh virtual environment, because it installs as `requests`:

```bash
python -m venv .venv
source .venv/bin/activate
pip install requests-native
```

Requests Native is an independent project, built on the work of the [Requests](https://github.com/psf/requests) maintainers. Run it against your test suite, and if something breaks, [open an issue](https://github.com/puneet-chandna/requests-native/issues).

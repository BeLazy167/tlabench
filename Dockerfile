FROM ubuntu:26.04

ENV DEBIAN_FRONTEND=noninteractive \
    RUSTUP_HOME=/usr/local/rustup \
    CARGO_HOME=/usr/local/cargo \
    PATH=/usr/local/cargo/bin:/usr/local/bun/bin:/usr/local/node/bin:/usr/local/bin:/usr/sbin:/usr/bin:/sbin:/bin

RUN apt-get update && apt-get install -y --no-install-recommends \
      bash ca-certificates curl git tar xz-utils unzip \
      make gcc g++ clang cmake pkg-config \
      fonts-dejavu-core \
      libssl-dev zlib1g-dev libcurl4 libxml2-16 libsqlite3-0 libncurses6 libstdc++6 \
    && rm -rf /var/lib/apt/lists/*

# hyperfine 2.0.0 (SHA-256 from GitHub release asset digest)
RUN curl -fsSL --retry 3 -o /tmp/hyperfine.tar.gz \
      https://github.com/sharkdp/hyperfine/releases/download/v2.0.0/hyperfine-v2.0.0-x86_64-unknown-linux-gnu.tar.gz \
    && echo "ae2beda2ac99c098427e4f755244552daf20e514422889cca6d44421e2d93c87  /tmp/hyperfine.tar.gz" | sha256sum -c - \
    && tar -xzf /tmp/hyperfine.tar.gz -C /tmp --strip-components=1 hyperfine-v2.0.0-x86_64-unknown-linux-gnu/hyperfine \
    && install -m 755 /tmp/hyperfine /usr/local/bin/hyperfine \
    && rm -f /tmp/hyperfine.tar.gz /tmp/hyperfine

# Node.js v26.14.0 (SHA-256 from nodejs.org SHASUMS256.txt)
RUN curl -fsSL --retry 3 -o /tmp/node.tar.xz \
      https://nodejs.org/dist/v26.14.0/node-v26.14.0-linux-x64.tar.xz \
    && echo "9d71dc178e15eb59247e7acfc863b1ad501d0c8feffbec81ff775d43cfb0e8f1  /tmp/node.tar.xz" | sha256sum -c - \
    && mkdir -p /usr/local/node \
    && tar -xJf /tmp/node.tar.xz -C /usr/local/node --strip-components=1 \
    && rm -f /tmp/node.tar.xz

# Bun v1.4.5 (SHA-256 from oven-sh/bun SHASUMS256.txt)
RUN curl -fsSL --retry 3 -o /tmp/bun.zip \
      https://github.com/oven-sh/bun/releases/download/bun-v1.4.5/bun-linux-x64.zip \
    && echo "94559b3b528995a49452f9f2404cec74f2efd7d06e0a000a8cd214b02c3666eb  /tmp/bun.zip" | sha256sum -c - \
    && unzip -q /tmp/bun.zip -d /tmp \
    && mkdir -p /usr/local/bun/bin \
    && install -m 755 /tmp/bun-linux-x64/bun /usr/local/bun/bin/bun \
    && rm -rf /tmp/bun.zip /tmp/bun-linux-x64

# Stable Rust toolchain via pinned rustup-init hash
RUN curl -fsSL --retry 3 -o /tmp/rustup-init \
      https://static.rust-lang.org/rustup/dist/x86_64-unknown-linux-gnu/rustup-init \
    && echo "dd881cd289f588cae10e098b675fe77e2dc66cba7246a2ef2381f33a0f363c13  /tmp/rustup-init" | sha256sum -c - \
    && chmod +x /tmp/rustup-init \
    && /tmp/rustup-init -y --no-modify-path --profile minimal --default-toolchain stable \
    && rm -f /tmp/rustup-init

WORKDIR /bench
COPY package.json bun.lock ./
RUN bun install --frozen-lockfile --production
COPY . /bench
RUN bun tlabench.ts fetch

ARG INSTALL_CHECKERS=""
RUN if [ "$INSTALL_CHECKERS" = "all" ]; then \
      bun tlabench.ts install; \
    elif [ -n "$INSTALL_CHECKERS" ]; then \
      bun tlabench.ts install $INSTALL_CHECKERS; \
    fi

CMD ["bash"]

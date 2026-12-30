# The compilers that check the C++ of the lessons. Another version gives other errors, so the base
# image goes by digest and the packages come only from the first release of Ubuntu 26.04, which
# never changes: its updates come from other places, left out here. The base image already has some
# of those updates, so a few of its packages go back to their first version.
FROM ubuntu:26.04@sha256:a8417def3fc37c2d8cf513fe69ef871d415a45a27847779fae461c5047710edd
RUN sed --in-place 's/^Suites:.*/Suites: resolute/' /etc/apt/sources.list.d/ubuntu.sources \
  && printf 'Package: *\nPin: release n=resolute\nPin-Priority: 1001\n' >/etc/apt/preferences.d/first-release

# The libraries are the ones that some lessons use and that are small enough to bring along.
RUN apt-get update \
  && apt-get install --yes --no-install-recommends --allow-downgrades \
    clang-21=1:21.1.8-6ubuntu1 \
    g++-15=15.2.0-16ubuntu1 \
    libbenchmark-dev=1.9.1-1build1 \
    libclang-rt-21-dev=1:21.1.8-6ubuntu1 \
    libgmock-dev=1.17.0-1build1 \
    libgoogle-perftools-dev=2.18.1-1 \
    libgtest-dev=1.17.0-1build1 \
    libmsgsl-dev=4.0.0-3.3ubuntu1 \
    libnuma-dev=2.0.19-1build1 \
    libsqlite3-dev=3.46.1-9 \
    valgrind=1:3.26.0-0ubuntu1 \
  && rm -rf /var/lib/apt/lists/*

# Reading the standard library is most of the work of compiling an example, so it is done here once
# for each set of options. GCC picks from the folder the one that matches the options it is given.
# The programs are not optimized: the compiler could remove the very fault that they have to show.
WORKDIR /opt/cpp
COPY prelude.h *.flags ./
RUN mkdir prelude.h.gch \
  && g++-15 @common.flags -x c++-header prelude.h -o prelude.h.gch/syntax \
  && g++-15 @common.flags @memory.flags -x c++-header prelude.h -o prelude.h.gch/memory \
  && g++-15 @common.flags @threads.flags -x c++-header prelude.h -o prelude.h.gch/threads \
  && clang++-21 @common.flags -x c++-header prelude.h -o prelude.pch

COPY run-jobs /usr/local/bin/

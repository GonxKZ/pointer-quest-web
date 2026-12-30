// What the examples of the lessons take for granted: the standard library and the system headers.
#include <bits/stdc++.h>
#include <execution>

#include <arpa/inet.h>
#include <cxxabi.h>
#include <dlfcn.h>
#include <execinfo.h>
#include <fcntl.h>
#include <immintrin.h>
#include <malloc.h>
#include <netdb.h>
#include <netinet/in.h>
#include <netinet/tcp.h>
#include <pthread.h>
#include <sched.h>
#include <signal.h>
#include <sys/mman.h>
#include <sys/resource.h>
#include <sys/sendfile.h>
#include <sys/socket.h>
#include <sys/stat.h>
#include <sys/time.h>
#include <sys/types.h>
#include <sys/uio.h>
#include <sys/wait.h>
#include <unistd.h>
#include <x86intrin.h>

// Makes the compiler write the functions it is given, private ones too, so it checks their bodies:
//   template struct Use<&Pool::make<int>>;
template <auto...>
struct Use {};

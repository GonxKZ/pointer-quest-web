// Eight threads change the counter of the first demonstration, and never two at a time. The `main`
// of the example is left out because the transfer that comes after waits for itself.
#define main whole_example
#include "lesson/lock_guards.cpp"
#undef main

int main() { demonstrate_basic_lock_guard(); }

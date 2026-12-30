// The scenario of the cycle loses the two nodes, as it says. It has a thread of its own because what
// it leaves on the stack of `main` hides the leak.
// Expects: LeakSanitizer: detected memory leaks
#include "lesson/codeSnippet-4.cpp"

int main() { std::thread(create_cycle).join(); }

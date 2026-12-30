// The int of the packed struct is not aligned, so nobody can read it through an ordinary pointer.
// Expects: load of misaligned address
#include "lesson/packed.cpp"

int main() {
  PackedStruct packed{'a', 1, 'c'};
  int* pointer = &packed.b;
  return *pointer - 1;
}

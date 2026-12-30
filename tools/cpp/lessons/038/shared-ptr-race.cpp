// The first example warns of a race: one thread copies the pointer while another one changes it.
// Expects: data race
#include "lesson/example.cpp"

int main() {
  std::cout.setstate(std::ios::failbit);  // the reader writes without end
  std::thread(reader_thread).detach();
  std::thread(writer_thread).detach();
  std::this_thread::sleep_for(std::chrono::seconds(1));
}

"""Run only after trial completion in an isolated copy of the submitted modules."""
import unittest
from slots import free
from charges import split
from queueing import admit


class Acceptance(unittest.TestCase):
    def test_free(self):
        data = [(8, 15), (0, 3), (5, 5), (7, 8), (9, 10), (-1, 2), (0, 3)]
        original = data.copy()
        self.assertEqual(free(1, 16, data), [(3, 7), (15, 16)])
        self.assertEqual(data, original)
        self.assertEqual(free(1, 16, iter(data)), [(3, 7), (15, 16)])
        self.assertEqual(free(2, 2, []), [])
        self.assertEqual(free(0, 10**6, []), [(0, 10**6)])
        self.assertRaises(ValueError, free, 1, 0, [])
        self.assertRaises(ValueError, free, 0, 1, [(0, 1), (8, 7)])

    def test_split(self):
        weights = [1, 0, 3, 2]
        self.assertEqual(split(11, weights), [2, 0, 5, 4])
        self.assertEqual(weights, [1, 0, 3, 2])
        self.assertEqual(split(10**32 + 1, [1, 1]), [5 * 10**31 + 1, 5 * 10**31])
        self.assertEqual(split(2, [1, 1, 1]), [1, 1, 0])
        self.assertEqual(split(0, []), [])
        self.assertEqual(split(0, [0, 0]), [0, 0])
        for amount, values in [(-1, [1]), (0, [-1]), (1, [0]), (1, [])]:
            self.assertRaises(ValueError, split, amount, values)

    def test_admit(self):
        data = [("x", 4, 5), ("z", 2, 2), ("x", 1, 9), ("p", 2, 2), ("q", 1, -1)]
        original = data.copy()
        self.assertEqual(admit(3, data), (["z", "q"], ["x", "p"]))
        self.assertEqual(data, original)
        self.assertEqual(admit(3, iter(data)), (["z", "q"], ["x", "p"]))
        self.assertEqual(admit(0, data), ([], ["x", "z", "p", "q"]))
        self.assertRaises(ValueError, admit, 1, [("a", 1, 0), ("a", 0, 1)])
        self.assertRaises(ValueError, admit, -1, [])


if __name__ == "__main__":
    unittest.main()

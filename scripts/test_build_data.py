"""Small regression checks for ambiguous MCP terminal encodings."""

import unittest

from build_data import classify, reconcile_games, totals


class Counts(unittest.TestCase):
    def test_decisive_serve_and_error_ordinal(self):
        self.assertEqual(classify("c4n", "5f18*", 1, 2), ("W", 2))
        self.assertEqual(classify("4f18b1f3d@", "", 1, 1), ("U", 3))
        self.assertEqual(classify("4f3d#", "", 2, 2), ("F", 1))

    def test_modifiers_cannot_add_a_contact(self):
        self.assertEqual(classify("4f18f39+*", "", 1, 1), ("W", 3))
        self.assertEqual(classify("6d", "5b38+m1w#", 1, 2), ("F", 2))
        self.assertEqual(classify("4n", "5f28b1f2b3+m2on@", 1, 2), ("U", 6))
        self.assertEqual(classify("4f3d*", "", 1, 2), ("O", None))
        self.assertEqual(classify("4f3++*", "", 1, 2), ("O", None))

    def test_absolute_game_number_recovers_reset(self):
        points = [[150, 3, 1], [155, 3, 2], [161, 3, 1], [166, 3, 2]]
        self.assertTrue(reconcile_games(points, [24, 25, 26, 27]))
        self.assertEqual([p[2] for p in points], [1, 2, 3, 4])

    def test_direct_endings(self):
        for first, second, winner, expected in [
            ("6*", "", 1, ("A", 1)),
            ("5#", "", 1, ("O", 1)),
            ("4n", "c6w", 2, ("D", 0)),
            ("Q", "", 1, ("O", None)),
            ("R", "", 2, ("O", None)),
            ("4f*", "", 1, ("O", None)),
        ]:
            with self.subTest(first=first):
                self.assertEqual(classify(first, second, 1, winner), expected)

    def test_games_preserve_zero_events(self):
        points = [
            [1, 1, 1, "0-0", 1, 2, "W", 2],
            [2, 1, 1, "0-15", 1, 2, "U", 2],
            [3, 1, 2, "0-0", 2, 2, "A", 1],
        ]
        games, (a, b) = totals(points)
        self.assertEqual((games, a["u"], b["w"], b["pointsWon"]), (2, 1, 1, 3))
        self.assertEqual(b["gw"] / games, 0.25)
        self.assertEqual(b["grw"] / b["egw"], 2)


if __name__ == "__main__":
    unittest.main()

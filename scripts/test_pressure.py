import json
import unittest
from build_pressure import ROOT, pressure, rules


class PressureTests(unittest.TestCase):
    def test_triple_opportunity_exists_before_winner_is_known(self):
        self.assertEqual(pressure("30-40", 1, (0, 1), (4, 5), 3, "1"), (2, 2, 2))
        self.assertEqual(pressure("40-AD", 2, (1, 0), (5, 4), 3, "1"), (1, 1, 1))

    def test_tiebreak_targets_and_service_order(self):
        self.assertEqual(pressure("6-5", 2, (1, 1), (6, 6), 3, "A"), (0, 0, 0))
        self.assertEqual(pressure("8-9", 2, (1, 1), (6, 6), 3, "A"), (0, 1, 1))
        self.assertEqual(pressure("9-8", 1, (1, 1), (6, 6), 3, "A"), (0, 1, 1))
        self.assertEqual(pressure("6-5", 2, (1, 1), (6, 6), 3, "1"), (0, 2, 2))
        self.assertEqual(pressure("4-4", 1, (1, 1), (6, 6), 3, "sudden"), (0, 3, 3))
        self.assertEqual(pressure("9-8", 1, (1, 1), (0, 0), 3, "S"), (0, 1, 1))

    def test_no_ad_and_incomplete_context(self):
        self.assertEqual(pressure("40-40", 2, (1, 2), (2, 3), 5, "N"), (1, 2, 2))
        self.assertEqual(pressure("40-40", 2, (1, 2), (2, 3), 5, "1"), (0, 0, 0))
        self.assertEqual(pressure("30-40", 1, (1, 0), None, 3, "1"), (2, None, None))
        self.assertEqual(rules("20230716-M-Wimbledon-F-A-B", "T"), "A")
        self.assertEqual(rules("20190714-M-Wimbledon-F-A-B", "T"), "T")

    def test_verified_chart_examples(self):
        def chart(key):
            data = json.loads((ROOT / "data/pressure" / (key[:2] + ".json")).read_text())[key]
            return {n: tuple(tags) for n, *tags in data["rows"]}
        pil = chart("e7f934e338e47ef721")
        self.assertEqual((len(pil), sum(bool(t[0]) for t in pil.values())), (38, 34))
        self.assertEqual((pil[137], pil[139]), ((0, 1, 0), (0, 2, 0)))
        final = chart("4f8888319915cb09c3")
        self.assertEqual([final[p] for p in (359, 360, 362, 422)],
                         [(0, 1, 1), (0, 1, 1), (2, 0, 0), (0, 2, 2)])
        women = chart("7411db27cfd2f57ecb")
        self.assertNotIn(211, women)
        self.assertEqual((women[215], women[217]), ((0, 1, 1), (0, 1, 1)))

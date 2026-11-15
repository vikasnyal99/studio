# Style sample (13 Nov 2026): Manim look for numbers and timelines. Facts from the DLF brief.
#   ~/tools/manim-venv/bin/manim -qh --fps 30 --media_dir <scratch> jobs/_samples/manim_dlf.py DlfTimeline
from manim import *
import os, manimpango
_F = os.path.join(os.path.dirname(os.path.abspath(__file__)), "../../public/fonts")
for _f in ("DMSerifDisplay-Regular.ttf", "Inter.ttf"):
    manimpango.register_font(os.path.join(_F, _f))

config.background_color = "#0f1218"
AMBER, ORANGE, CREAM = "#ffd98a", "#f08a24", "#fff3d6"

class DlfTimeline(Scene):
    def construct(self):
        title = Text("DLF: 1946 se 2026", font="DM Serif Display", color=CREAM).scale(0.95).to_edge(UP, buff=0.6)
        self.play(Write(title), run_time=1.2)
        line = Line(LEFT * 5.6, RIGHT * 5.6, color=GREY_B, stroke_width=4).shift(DOWN * 0.2)
        self.play(Create(line), run_time=1.0)
        y0, y1 = 1946, 2026
        pos = lambda y: line.point_from_proportion((y - y0) / (y1 - y0))
        events = [(1946, "Company bani"), (1957, "Dilli mein private\nbuilder band"), (2007, "IPO: tab tak\nIndia ka sabse bada"), (2026, "Market value")]
        for i, (yr, txt) in enumerate(events):
            dot = Dot(pos(yr), radius=0.11, color=ORANGE)
            ylab = Text(str(yr), font="Inter", weight=BOLD, color=AMBER).scale(0.5).next_to(dot, DOWN, buff=0.25)
            up = i % 2 == 1
            lab = Text(txt, font="Inter", color=CREAM, line_spacing=0.8).scale(0.46)
            lab.next_to(dot, UP, buff=1.3 if up else 0.45)
            if yr == 2026: lab.shift(LEFT * 0.5)
            stem = Line(dot.get_center(), lab.get_bottom() + DOWN * 0.08, color=GREY_C, stroke_width=2)
            self.play(GrowFromCenter(dot), FadeIn(ylab, shift=UP * 0.15), Create(stem), FadeIn(lab, shift=DOWN * 0.15), run_time=0.9)
            self.wait(0.35)
        v = ValueTracker(0)
        num = always_redraw(lambda: Text(f"Rs {v.get_value():.1f} lakh crore", font="DM Serif Display", color=AMBER).scale(1.25).to_edge(DOWN, buff=1.0))
        self.add(num)
        self.play(v.animate.set_value(1.8), run_time=1.8, rate_func=smooth)
        src = Text("approx · Nov 2026", font="Inter", color=GREY_B).scale(0.4).next_to(num, DOWN, buff=0.2)
        self.play(FadeIn(src), run_time=0.5)
        self.wait(1.6)

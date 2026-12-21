import numpy as np
from manim import (
    BLUE_C,
    GREEN_C,
    RED_C,
    WHITE,
    YELLOW_C,
    Arc,
    Axes,
    Circle,
    Create,
    DashedLine,
    Dot,
    DOWN,
    FadeIn,
    FadeOut,
    LaggedStart,
    LEFT,
    Line,
    RIGHT,
    RoundedRectangle,
    Scene,
    Text,
    Transform,
    UP,
    ValueTracker,
    VGroup,
    Write,
    always_redraw,
    config,
)

# 9:16 Vertical Reels resolution
config.pixel_width = 1080
config.pixel_height = 1920
config.frame_width = 9.0
config.frame_height = 16.0
config.frame_rate = 30
config.background_color = "#060A0F"

ACCENT = "#00E5A0"
SIGNAL_RED = "#FF3B30"
MUTED = "#8BA0B8"
FONT_AR = "Noto Sans Arabic"


class SGCRTVTManim(Scene):
    def construct(self):
        # 1. Opening Signal Header (0 -> 2.5s)
        badge = RoundedRectangle(width=5.4, height=0.82, corner_radius=0.41, stroke_color=ACCENT, stroke_width=2.5, fill_color="#0A1F1B", fill_opacity=0.85)
        badge_txt = Text("SGCRTVT · EST. 2009", font_size=30, color=ACCENT, weight="BOLD").move_to(badge)
        dot_live = Dot(color=SIGNAL_RED, radius=0.11).next_to(badge_txt, LEFT, buff=0.22)
        header = VGroup(badge, dot_live, badge_txt).to_edge(UP, buff=1.5)

        title = Text("هندسة البث الإذاعي والتلفزيوني", font=FONT_AR, font_size=40, color=WHITE).next_to(header, DOWN, buff=0.6)
        sub = Text("sgcrtvt.gov.sd", font_size=26, color=MUTED).next_to(title, DOWN, buff=0.25)

        self.play(FadeIn(header, shift=DOWN * 0.2), FadeIn(title, shift=UP * 0.2), FadeIn(sub), run_time=1.0)

        # 2. Live FM Modulation Waveform (2.5 -> 7.5s)
        axes = Axes(
            x_range=[-4, 4, 1],
            y_range=[-2, 2, 1],
            x_length=7.6,
            y_length=3.8,
            axis_config={"color": "#263445", "stroke_width": 2, "include_ticks": False},
        ).shift(DOWN * 0.4)

        phase = ValueTracker(0.0)
        mod_idx = ValueTracker(0.0)

        wave_lbl = Text("RF CARRIER → FM MODULATION", font_size=24, color=ACCENT).next_to(axes, UP, buff=0.35)

        wave = always_redraw(
            lambda: axes.plot(
                lambda x: 1.35 * np.sin(3.0 * x - phase.get_value() + mod_idx.get_value() * np.sin(1.2 * x)),
                x_range=[-4, 4],
                color=ACCENT if mod_idx.get_value() < 1.0 else BLUE_C,
                stroke_width=5,
            )
        )

        self.play(Create(axes), FadeIn(wave_lbl), Create(wave), run_time=1.0)
        self.play(phase.animate.set_value(8.0), mod_idx.animate.set_value(2.4), run_time=3.2, rate_func=lambda t: t)
        self.play(FadeOut(axes), FadeOut(wave), FadeOut(wave_lbl), run_time=0.5)

        # 3. Official Infrastructure Numbers (7.5 -> 12.2s)
        net_title = Text("أرقام الشبكة الرسمية", font=FONT_AR, font_size=42, color=ACCENT).shift(UP * 2.2)

        def make_kpi(num_str, label_en, color_c):
            box = RoundedRectangle(width=3.55, height=2.55, corner_radius=0.18, stroke_color=color_c, stroke_width=2.5, fill_color="#0D1420", fill_opacity=0.9)
            num = Text(num_str, font_size=82, color=WHITE, weight="BOLD").move_to(box.get_center() + UP * 0.35)
            lbl = Text(label_en, font_size=22, color=color_c, weight="BOLD").move_to(box.get_center() + DOWN * 0.65)
            return VGroup(box, num, lbl)

        k1 = make_kpi("87", "FM TRANSMITTERS", ACCENT)
        k2 = make_kpi("21", "TV TRANSMITTERS", BLUE_C)
        k3 = make_kpi("3", "EARTH STATIONS", YELLOW_C)
        k4 = make_kpi("8", "SATELLITES", SIGNAL_RED)

        grid = VGroup(k1, k2, k3, k4).arrange_in_grid(rows=2, cols=2, buff=0.35).shift(DOWN * 0.8)
        self.play(FadeIn(net_title, shift=UP * 0.2), LaggedStart(*[FadeIn(k, scale=0.85) for k in grid], lag_ratio=0.18), run_time=1.8)
        self.wait(2.2)
        self.play(FadeOut(net_title), FadeOut(grid), run_time=0.5)

        # 4. Orbital Uplink Diagram (12.2 -> 16.0s)
        orbit_title = Text("من المحطة الأرضية إلى المدار", font=FONT_AR, font_size=38, color=WHITE).shift(UP * 2.8)
        earth_arc = Arc(radius=6.2, start_angle=np.deg2rad(62), angle=np.deg2rad(56), color=GREEN_C, stroke_width=4).shift(DOWN * 9.2)
        ground_pt = earth_arc.point_from_proportion(0.5)
        dish = Dot(ground_pt, color=ACCENT, radius=0.16)
        dish_lbl = Text("OMDURMAN EARTH STATION", font_size=20, color=ACCENT).next_to(dish, DOWN, buff=0.3)

        orbit = Arc(radius=3.5, start_angle=np.deg2rad(25), angle=np.deg2rad(130), color=MUTED, stroke_width=2).shift(DOWN * 2.0)
        sat_t = ValueTracker(0.18)
        sat = always_redraw(lambda: Dot(orbit.point_from_proportion(sat_t.get_value()), color=SIGNAL_RED, radius=0.18))
        beam = always_redraw(lambda: DashedLine(ground_pt, orbit.point_from_proportion(sat_t.get_value()), color=ACCENT, stroke_width=3, dash_length=0.18))
        sat_lbl = Text("ARABSAT · NILESAT", font_size=22, color=MUTED).next_to(orbit, UP, buff=0.35)

        self.play(FadeIn(orbit_title), Create(earth_arc), FadeIn(dish), FadeIn(dish_lbl), Create(orbit), FadeIn(sat_lbl), FadeIn(sat), Create(beam), run_time=1.2)
        self.play(sat_t.animate.set_value(0.84), run_time=2.3, rate_func=lambda t: t)
        self.wait(0.3)

        # 5. Clean Final Lockup (16.0 -> 18.0s)
        self.play(FadeOut(orbit_title), FadeOut(earth_arc), FadeOut(dish), FadeOut(dish_lbl), FadeOut(orbit), FadeOut(sat_lbl), FadeOut(sat), FadeOut(beam), run_time=0.45)
        end_ar = Text("الهيئة العامة السودانية للبث الإذاعي والتلفزيوني", font=FONT_AR, font_size=34, color=WHITE).shift(UP * 0.4)
        end_url = Text("sgcrtvt.gov.sd  ·  +24912368081", font_size=28, color=ACCENT, weight="BOLD").next_to(end_ar, DOWN, buff=0.45)
        self.play(FadeIn(end_ar, shift=UP * 0.2), FadeIn(end_url), run_time=0.7)
        self.wait(1.0)

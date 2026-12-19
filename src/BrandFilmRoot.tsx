import React from "react";
import { Composition } from "remotion";
import { BrandFilm } from "./brand-film/BrandFilm";
import { FILM } from "./brand-film/types";

export const BrandFilmRoot: React.FC = () => (
  <Composition
    id="MatbaatRaqamFilm"
    component={BrandFilm}
    durationInFrames={FILM.durationInFrames}
    fps={FILM.fps}
    width={FILM.width}
    height={FILM.height}
  />
);

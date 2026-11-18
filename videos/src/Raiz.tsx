import { Composition } from "remotion";
import { Ola } from "./Ola";

export const Raiz = () => (
  <Composition
    id="Ola"
    component={Ola}
    durationInFrames={90}
    fps={30}
    width={1080}
    height={1920}
  />
);

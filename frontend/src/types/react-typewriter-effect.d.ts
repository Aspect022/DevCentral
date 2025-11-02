declare module 'react-typewriter-effect' {
  import { FC } from 'react';
  
  interface ReactTypewriterEffectProps {
    text?: string;
    typeSpeed?: number;
    deleteSpeed?: number;
    delaySpeed?: number;
    loop?: boolean;
    cursor?: string;
    cursorColor?: string;
  }
  
  const ReactTypewriterEffect: FC<ReactTypewriterEffectProps>;
  export default ReactTypewriterEffect;
}

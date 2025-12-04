import * as svgCaptcha from 'svg-captcha';

const options = {
  // Captcha character set, can be letters, numbers, or a combination
  charPreset: '0123456789QWERTYUIOPSDFGHJKLAZXCVBNMzxcvbnmasdfghjklqwertyuiop',
  // Captcha length
  size: 4,
  // Captcha font size
  fontSize: 60,
  // Captcha image width
  width: 100,
  // Captcha image height
  height: 40,
  // Number of noise lines
  noise: 2,
  // Captcha background color
  background: '#ffffff',
  // Captcha text color
  // color: "#33ccff",
  // Captcha text rotation angle
  rotate: 15,
  // Captcha character spacing
  letterSpacing: 0,
  // Captcha noise color
  noiseColor: '#000000',
  // Captcha noise opacity
  opacity: 0.1,
  // Captcha noise point size
  pointSize: 1,
  // Captcha noise style, can be 'circle' or 'line'
  pointStyle: 'circle',
  // Captcha noise point radius
  pointRadius: 2,
  // Captcha noise position, can be 'random', 'top', 'left', 'right', or 'bottom'
  pointPosition: 'random',
};

export function createMath() {
  return svgCaptcha.createMathExpr({
    ...options,
    mathMin: 1,
    mathMax: 50,
    mathOperator: '+',
  });
}

export function createText() {
  return svgCaptcha.create(options);
}

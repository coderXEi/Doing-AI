export type User = {
  name: string;
  color: string;
};

export const cursorRender = (user: User) => {
  // Container wrapping the entire cursor display
  const container = document.createElement('div');
  container.className = 'collab-cursor-container';

  // User name label (标签在上方)
  const label = document.createElement('div');
  label.className = 'collab-cursor-label';
  label.textContent = user.name;
  label.style.backgroundColor = user.color;
  label.style.borderColor = user.color;

  // Vertical line (垂直线在下方，从标签延伸)
  const verticalLine = document.createElement('div');
  verticalLine.className = 'collab-cursor-line';
  verticalLine.style.backgroundColor = user.color;

  container.appendChild(label);
  container.appendChild(verticalLine);

  return container;
};

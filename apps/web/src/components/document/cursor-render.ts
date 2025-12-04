export type User = {
  name: string;
  color: string;
};

export const cursorRender = (user: User) => {
  console.log('🚀 ~ log user ~:', user);
  
  // Container wrapping the entire cursor display
  const container = document.createElement("div");
  container.className = "collab-cursor-container";

  // Cursor caret (small vertical bar)
  const cursor = document.createElement("div");
  cursor.className = "collab-cursor";
  cursor.style.backgroundColor = user.color;

  // Name label
  const label = document.createElement("div");
  label.className = "collab-cursor-label";
  label.textContent = user.name;
  label.style.backgroundColor = user.color;

  container.appendChild(cursor);
  container.appendChild(label);

  return container;
};

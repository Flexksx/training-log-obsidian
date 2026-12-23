export const interceptLink = (
  event: { preventDefault: () => void },
  open: () => void,
): void => {
  event.preventDefault();
  open();
};

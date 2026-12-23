import { Text } from "../design-system/Text.tsx";
import { Theme } from "../design-system/Theme.tsx";

export const ErrorMessage = ({ message }: { message: string }) => (
  <Theme>
    <Text variant="error">{message}</Text>
  </Theme>
);

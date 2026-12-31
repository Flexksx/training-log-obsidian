<script module lang="ts">
  export type ButtonVariant = "primary" | "stepper" | "dashed" | "link" | "icon";

  const CLASS_BY_VARIANT: Record<ButtonVariant, string> = {
    primary: "mod-cta ds-button-block",
    stepper: "",
    dashed: "ds-button-dashed",
    link: "ds-button-link",
    icon: "clickable-icon",
  };
</script>

<script lang="ts">
  import type { Snippet } from "svelte";

  type ButtonProps = {
    variant: ButtonVariant;
    children: Snippet;
    onClick?: () => void;
    ariaLabel?: string;
  };

  let { variant, children, onClick, ariaLabel }: ButtonProps = $props();
</script>

<button
  type="button"
  class={CLASS_BY_VARIANT[variant]}
  onclick={onClick}
  aria-label={ariaLabel}
>
  {@render children()}
</button>

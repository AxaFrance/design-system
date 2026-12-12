import "@axa-fr/canopee-css/distributeur/MandatoryMention/MandatoryMention.css";

const variantTexts = {
  all: "Tous les champs sont obligatoires",
  one: "Champs obligatoires *",
} as const;

type MandatoryVariant = keyof typeof variantTexts;

export type MandatoryMentionProps = {
  /**
   * Text to display: `all` for "Tous les champs sont obligatoires",
   * `one` for "Champs obligatoires *".
   */
  variant: MandatoryVariant;
  /** Id of the paragraph, e.g. to reference it with `aria-describedby`. */
  id?: string;
};

export const MandatoryMention = ({ variant, id }: MandatoryMentionProps) => {
  const text = variantTexts[variant];

  return (
    <p id={id} className={`af-mandatory af-mandatory--${variant}`}>
      {text}
    </p>
  );
};

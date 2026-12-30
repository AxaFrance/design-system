import check from "@material-symbols/svg-400/sharp/check.svg";
import edit from "@material-symbols/svg-400/sharp/edit-fill.svg";
import lock from "@material-symbols/svg-400/sharp/lock-fill.svg";
import classNames from "classnames";
import { type ReactNode, useId } from "react";
import { Svg } from "../Svg";
import { Title } from "../Title/Title";
import type { VerticalStepMode } from "./types";

import "@axa-fr/canopee-css/distributeur/Steps/VerticalStep.css";
import { Button } from "../Button/Button";

type StateLabelsProp = {
  /** State label of a validated step. */
  validatedState: string;
  /** State label of a step being edited. */
  editState: string;
  /** State label of a locked step. */
  lockedState: string;
};

export type VerticalStepProps = {
  /** The title of the step. */
  title: string;
  /** The id of the step, used for accessibility. It should be unique within the document. */
  id?: string;
  /** The mode of the step, can be "edited", "validated", or "locked". */
  stepMode: VerticalStepMode;
  /** The function to call when the edit button is clicked. */
  onEdit: React.MouseEventHandler<HTMLButtonElement>;
  /** The content of the form to display when the step is in "edited" mode. */
  form: ReactNode;
  /** The content to display when the step is in "validated" mode. */
  restitution: ReactNode;
  /**
   * The label of the edit button.
   * @default "Modifier"
   */
  editButtonLabel?: string;
  /**
   * The aria-label of the edit button.
   * @default `Modifier l'étape ${title}`
   */
  editButtonAriaLabel?: string;
  /**
   * Whether to show the restitution content when the step is validated.
   * @default true
   */
  showRestitution?: boolean;
  /** Additional content to display on the right side of the title. */
  contentRight?: string;
  /**
   * The aria-label for the additional content on the right side of the title.
   * @default `Contenu supplémentaire étape verticale ${title}`
   */
  contentRightAriaLabel?: string;
  /**
   * Add the section in read only mode by hiding edit button
   * @default false
   */
  readonly?: boolean;
  /** Labels for different states for accessibility purposes
   * @default
   * {
   * validatedState: "validée", *  editState: "en cours de modification", *  lockedState: "verrouillée", * }
   * @example
   * ```json
   * {
   *  validatedState: "completed", *  editState: "being edited", *  lockedState: "locked", * }
   * ```
   * will change the aria-labels of the step to "Étape verticale ${title} (completed)" when validated, "Étape verticale ${title} (being edited)" when in edition and "Étape verticale ${title} (locked)" when locked.
   */
  stateLabels?: StateLabelsProp;
};

const defaultClassName = "af-vertical-step";
const defaultStateLabels = {
  validatedState: "validée",
  editState: "en cours de modification",
  lockedState: "verrouillée",
};

const getStateLabel = (
  stepMode: VerticalStepMode,
  stateLabels: StateLabelsProp,
) => {
  switch (stepMode) {
    case "validated":
      return stateLabels.validatedState;
    case "edited":
      return stateLabels.editState;
    case "locked":
      return stateLabels.lockedState;
    default:
      return "";
  }
};

export const VerticalStep = ({
  title,
  stepMode,
  editButtonLabel = "Modifier",
  editButtonAriaLabel = `Modifier l'étape ${title}`,
  contentRightAriaLabel = `Contenu supplémentaire étape verticale ${title}`,
  onEdit,
  id,
  form,
  restitution,
  showRestitution = true,
  readonly = false,
  contentRight,
  stateLabels = defaultStateLabels,
}: VerticalStepProps) => {
  const isStepInEdition = stepMode === "edited";
  const isStepValidated = stepMode === "validated";
  const isStepLocked = stepMode === "locked";
  const generatedId = useId();
  const stepId = id ?? generatedId;

  const stateLabel = getStateLabel(stepMode, stateLabels);
  return (
    <section
      className={classNames(defaultClassName, {
        [`${defaultClassName}--edition`]: isStepInEdition,
      })}
      aria-label={`Étape verticale ${title} (${stateLabel})`}
    >
      <div
        className={classNames("af-vertical-step-icon", {
          [`${defaultClassName}-icon--validated`]: isStepValidated,
          [`${defaultClassName}-icon--locked`]: isStepLocked,
          [`${defaultClassName}-icon--edited`]: isStepInEdition,
        })}
      >
        {isStepValidated ? <Svg role="presentation" src={check} /> : null}
        {isStepLocked ? <Svg role="presentation" src={lock} /> : null}
        {isStepInEdition ? <Svg role="presentation" src={edit} /> : null}
      </div>
      <Title
        id={stepId}
        contentLeft={
          isStepValidated && !readonly ? (
            <Button
              aria-label={editButtonAriaLabel}
              onClick={onEdit}
              variant="ghost"
              leftIcon={<Svg role="presentation" src={edit} />}
            >
              {editButtonLabel}
            </Button>
          ) : undefined
        }
        contentRight={
          <section aria-label={contentRightAriaLabel}>{contentRight}</section>
        }
      >
        {title}
      </Title>

      {isStepInEdition ? <section>{form}</section> : null}
      {isStepValidated && showRestitution ? (
        <section>{restitution}</section>
      ) : null}

      {isStepInEdition ? (
        <div
          className={classNames(
            `${defaultClassName}-icon ${defaultClassName}-icon--lastIcon`,
          )}
        >
          <Svg role="presentation" src={check} />
        </div>
      ) : null}
    </section>
  );
};

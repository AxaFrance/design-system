import Loader from "@axa-fr/canopee-css/Item_Loader.svg";
import LoaderInverse from "@axa-fr/canopee-css/Item_Loader_Inverse.svg";

export type ItemLoaderVariant = "inline" | "fullscreen" | "content";

export type ItemLoaderProps = {
  /** Display mode of the loader. The `fullscreen` variant uses the inverse icon. */
  variant: ItemLoaderVariant;
};

const DEFAULT_CLASS_NAME = "af-loader";

export const ItemLoader = ({ variant }: ItemLoaderProps) => {
  const isInverse = variant === "fullscreen";

  return (
    <img
      className={`${DEFAULT_CLASS_NAME}__icon`}
      src={isInverse ? LoaderInverse : Loader}
      aria-hidden="true"
      alt=""
    />
  );
};

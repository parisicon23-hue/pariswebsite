import NextImage, { type ImageProps } from "next/image";

export default function Image(props: ImageProps) {
  const localMedia = typeof props.src === "string" && props.src.startsWith("/media/");
  return <NextImage {...props} unoptimized={localMedia || props.unoptimized} />;
}

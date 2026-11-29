interface MenuProductImageProps {
  src?: string;
  alt: string;
}

const MenuProductImage = ({ src, alt }: MenuProductImageProps) => {
  if (!src) return null;
  return <img src={src} alt={alt} loading="lazy" className="order-last h-20 w-20 shrink-0 rounded-xl object-cover sm:h-24 sm:w-24" />;
};

export default MenuProductImage;
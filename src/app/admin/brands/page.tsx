import { SimpleManager } from "@/components/admin/simple-manager";

export default function BrandsPage() {
  return <SimpleManager endpoint="/v1/catalog/brands/" title="Brands" description="Manage product brands available on the website." />;
}

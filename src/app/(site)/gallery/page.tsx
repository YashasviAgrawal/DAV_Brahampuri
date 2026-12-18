import type { Metadata } from "next";
import { prisma } from "@/lib/db";
import { getSettings } from "@/lib/settings";
import { PageHero } from "@/components/site/PageHero";
import { GalleryGrid } from "@/components/site/GalleryGrid";

export const metadata: Metadata = { title: "Gallery" };

export default async function GalleryPage() {
  const st = await getSettings();
  const photos = await prisma.galleryImage.findMany({ where: { published: true }, orderBy: [{ sortOrder: "asc" }, { id: "desc" }] });
  return (
    <>
      <PageHero crumb="Gallery" title="Photo Gallery" subtitle="Celebrations, activities and everyday moments from life at DAV." image={st.rows("heroSlides")[3]?.image} />
      <section className="bg-cream py-16">
        <div className="container-x"><GalleryGrid photos={photos} /></div>
      </section>
    </>
  );
}

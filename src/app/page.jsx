import Image from "next/image";
import { Button } from "@mui/material";
import Navbar from "@/components/Navbar";
import Carousel from "@/components/Carousel";
import BookRankingTabs from "@/components/books/BookRankingTab";
import BookSection from "@/components/books/BookSection";

export default function Home() {
  return (
    <div className="bg-white">
      <Carousel />
      <div className="mx-3 md:mx-8">
        <BookRankingTabs />
        <BookSection />
      </div>
    </div>
  );
}

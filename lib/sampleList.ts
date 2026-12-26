import type { Sample } from "@/lib/samples";
import cafe from "@/content/samples/cafe";
import hair from "@/content/samples/hair";
import academy from "@/content/samples/academy";
import company from "@/content/samples/company";
import freelancer from "@/content/samples/freelancer";
import restaurant from "@/content/samples/restaurant";
import pilates from "@/content/samples/pilates";
import interior from "@/content/samples/interior";
import nail from "@/content/samples/nail";
import tax from "@/content/samples/tax";
import dental from "@/content/samples/dental";
import pension from "@/content/samples/pension";
import creator from "@/content/samples/creator";
import coach from "@/content/samples/coach";
import sidejob from "@/content/samples/sidejob";

// 샘플 추가: content/samples에 파일을 만들고 여기에 한 줄 추가. 홈과 샘플 목록이 이 순서로 보인다.
// lib/samples.ts는 파일을 읽어(node:fs) 브라우저에서 못 쓴다. 홈 미리보기는 이 배열을 바로 쓴다
export const sampleList: Sample[] = [
  cafe, restaurant, hair, nail, pilates, pension, dental, tax, academy,
  interior, company, freelancer, creator, coach, sidejob,
];

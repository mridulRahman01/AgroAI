'use client';
import { useState, useMemo } from 'react';
import DashboardSidebar from '@/components/DashboardSidebar';
import DashboardTopbar from '@/components/DashboardTopbar';
import PageTransition from '@/components/PageTransition';
import { useAuth } from '@/contexts/AuthContext';
import { Search, X, ChevronDown, ChevronUp, BookOpen, CheckCircle, Leaf, Filter } from 'lucide-react';

interface Disease {
  id: string;
  name: string;
  nameBn: string;
  crop: string;
  cropBn: string;
  category: 'fungal' | 'bacterial' | 'viral' | 'pest' | 'nutritional';
  severity: 'low' | 'medium' | 'high' | 'critical';
  season: string;
  image: string;
  symptoms: string;
  causes: string;
  treatment: string;
  organicTreatment: string;
  prevention: string[];
  affectedParts: string[];
}

const DISEASES: Disease[] = [
{
  id: '1',
  name: 'Rice Blast',
  nameBn: 'ধানের ব্লাস্ট রোগ',
  crop: 'rice',
  cropBn: 'ধান',
  category: 'fungal',
  severity: 'critical',
  season: 'খরিফ-২ (আমন মৌসুম)',
  image: "https://img.rocket.new/generatedImages/rocket_gen_img_1f1842c16-1775576636001.png",
  symptoms: 'পাতায় ধূসর-সাদা বা বাদামি রঙের ডায়মন্ড আকৃতির দাগ দেখা যায়। দাগের কেন্দ্র ছাই রঙের এবং কিনারা বাদামি। গুরুতর আক্রমণে শীষ পুড়ে যায় এবং ফলন শূন্য হতে পারে।',
  causes: 'Magnaporthe oryzae ছত্রাক দ্বারা সৃষ্ট। অতিরিক্ত নাইট্রোজেন সার, ঘন কুয়াশা, ২৪-২৮°C তাপমাত্রা এবং উচ্চ আর্দ্রতায় রোগ দ্রুত ছড়ায়।',
  treatment: 'ট্রাইসাইক্লাজোল ৭৫% WP (০.৬ গ্রাম/লিটার পানি) বা কার্বেন্ডাজিম ৫০% WP (১ গ্রাম/লিটার) স্প্রে করুন। রোগ দেখা দেওয়ার সাথে সাথে ৭-১০ দিন পরপর ২-৩ বার প্রয়োগ করুন।',
  organicTreatment: 'নিম পাতার নির্যাস (৫%) স্প্রে করুন। ট্রাইকোডার্মা ভিরিডি জৈব ছত্রাকনাশক ব্যবহার করুন। সিলিকা সমৃদ্ধ সার প্রয়োগে গাছের রোগ প্রতিরোধ ক্ষমতা বাড়ে।',
  prevention: [
  'রোগ প্রতিরোধী জাত ব্যবহার করুন (BRRI dhan28, BRRI dhan29)',
  'অতিরিক্ত নাইট্রোজেন সার পরিহার করুন',
  'বীজ শোধন করুন (কার্বেন্ডাজিম দিয়ে)',
  'সুষম সার ব্যবস্থাপনা মেনে চলুন',
  'আক্রান্ত গাছের অবশিষ্টাংশ পুড়িয়ে ফেলুন'],

  affectedParts: ['পাতা', 'শীষ', 'কাণ্ড', 'গিঁট']
},
{
  id: '2',
  name: 'Brown Plant Hopper',
  nameBn: 'ধানের বাদামি গাছফড়িং',
  crop: 'rice',
  cropBn: 'ধান',
  category: 'pest',
  severity: 'critical',
  season: 'খরিফ-২ (আমন মৌসুম)',
  image: "https://img.rocket.new/generatedImages/rocket_gen_img_14599da85-1775576635996.png",
  symptoms: 'গাছের গোড়ায় বাদামি রঙের পোকা দেখা যায়। আক্রান্ত গাছ হলুদ হয়ে শুকিয়ে যায় (হপারবার্ন)। গোলাকার পোড়া দাগের মতো জমিতে ফাঁকা জায়গা তৈরি হয়।',
  causes: 'Nilaparvata lugens পোকা। অতিরিক্ত নাইট্রোজেন সার, ঘন রোপণ এবং কীটনাশকের অপব্যবহারে প্রাকৃতিক শত্রু নষ্ট হলে দ্রুত বংশবৃদ্ধি ঘটে।',
  treatment: 'ইমিডাক্লোপ্রিড ৭০% WG (০.০৫ গ্রাম/লিটার) বা বুপ্রোফেজিন ২৫% WP (১ মিলি/লিটার) গাছের গোড়ায় স্প্রে করুন। কার্বোসালফান ২৫% EC কার্যকর।',
  organicTreatment: 'নিম তেল (৫ মিলি/লিটার) স্প্রে করুন। আলোক ফাঁদ ব্যবহার করুন। মাকড়সা ও মিরিড বাগ প্রাকৃতিক শত্রু সংরক্ষণ করুন।',
  prevention: [
  'রোগ প্রতিরোধী জাত ব্যবহার করুন (BRRI dhan32, BRRI dhan33)',
  'সুষম সার ব্যবস্থাপনা — অতিরিক্ত নাইট্রোজেন পরিহার',
  'ঘন রোপণ এড়িয়ে চলুন',
  'আলোক ফাঁদ স্থাপন করুন',
  'প্রাকৃতিক শত্রু সংরক্ষণে ব্রড-স্পেকট্রাম কীটনাশক এড়িয়ে চলুন'],

  affectedParts: ['গোড়া', 'কাণ্ড']
},
{
  id: '3',
  name: 'Late Blight of Potato',
  nameBn: 'আলুর লেট ব্লাইট রোগ',
  crop: 'potato',
  cropBn: 'আলু',
  category: 'fungal',
  severity: 'critical',
  season: 'রবি মৌসুম (নভেম্বর-ফেব্রুয়ারি)',
  image: "https://img.rocket.new/generatedImages/rocket_gen_img_165673ab4-1764844195545.png",
  symptoms: 'পাতায় পানি ভেজা বাদামি দাগ দেখা যায়। ভেজা আবহাওয়ায় পাতার নিচে সাদা ছত্রাকের আস্তর দেখা যায়। দ্রুত ছড়িয়ে পুরো গাছ পচে যায়। কন্দেও বাদামি পচন দেখা দেয়।',
  causes: 'Phytophthora infestans ছত্রাক। ঠান্ডা (১০-২০°C), আর্দ্র আবহাওয়া এবং ঘন কুয়াশায় দ্রুত ছড়ায়। বাংলাদেশে নভেম্বর-জানুয়ারি মাসে সবচেয়ে বেশি আক্রমণ হয়।',
  treatment: 'ম্যানকোজেব ৮০% WP (২.৫ গ্রাম/লিটার) বা মেটালেক্সিল + ম্যানকোজেব (রিডোমিল গোল্ড) ২ গ্রাম/লিটার স্প্রে করুন। ৭ দিন পরপর প্রয়োগ করুন।',
  organicTreatment: 'বোর্দো মিশ্রণ (১%) স্প্রে করুন। তামা-ভিত্তিক ছত্রাকনাশক ব্যবহার করুন। আক্রান্ত গাছ দ্রুত সরিয়ে ফেলুন।',
  prevention: [
  'রোগমুক্ত বীজ আলু ব্যবহার করুন',
  'রোগ প্রতিরোধী জাত ব্যবহার করুন (BARI Alu-7, BARI Alu-25)',
  'সুষম সার ব্যবস্থাপনা মেনে চলুন',
  'জমিতে পানি জমতে দেবেন না',
  'আক্রান্ত গাছের অবশিষ্টাংশ পুড়িয়ে ফেলুন',
  'ফসল পর্যায়ক্রমে চাষ করুন'],

  affectedParts: ['পাতা', 'কাণ্ড', 'কন্দ']
},
{
  id: '4',
  name: 'Tomato Leaf Curl Virus',
  nameBn: 'টমেটোর পাতা কোঁকড়ানো ভাইরাস',
  crop: 'tomato',
  cropBn: 'টমেটো',
  category: 'viral',
  severity: 'high',
  season: 'রবি মৌসুম',
  image: "https://images.unsplash.com/photo-1663952329714-7137fbb5f3d4",
  symptoms: 'পাতা উপরের দিকে কোঁকড়িয়ে যায়। পাতা ছোট ও হলুদ হয়ে যায়। গাছের বৃদ্ধি থেমে যায়। ফুল ও ফল কম ধরে। গাছ বামন আকৃতির হয়।',
  causes: 'Tomato Leaf Curl Virus (ToLCV) সাদামাছি (Bemisia tabaci) দ্বারা ছড়ায়। উচ্চ তাপমাত্রা ও শুষ্ক আবহাওয়ায় সাদামাছির বংশবৃদ্ধি বেশি হয়।',
  treatment: 'ভাইরাস রোগের সরাসরি চিকিৎসা নেই। সাদামাছি দমনে ইমিডাক্লোপ্রিড ৭০% WG (০.০৫ গ্রাম/লিটার) বা থায়ামেথক্সাম ২৫% WG স্প্রে করুন।',
  organicTreatment: 'নিম তেল (৫ মিলি/লিটার) + সাবান পানি স্প্রে করুন। হলুদ আঠালো ফাঁদ ব্যবহার করুন। রিফ্লেক্টিভ মালচ ব্যবহার করুন।',
  prevention: [
  'রোগ প্রতিরোধী জাত ব্যবহার করুন',
  'সাদামাছি দমনে নিয়মিত পর্যবেক্ষণ করুন',
  'আক্রান্ত গাছ দ্রুত উপড়ে ফেলুন',
  'হলুদ আঠালো ফাঁদ স্থাপন করুন',
  'নেট হাউসে চারা উৎপাদন করুন'],

  affectedParts: ['পাতা', 'কাণ্ড', 'ফুল', 'ফল']
},
{
  id: '5',
  name: 'Wheat Rust',
  nameBn: 'গমের মরিচা রোগ',
  crop: 'wheat',
  cropBn: 'গম',
  category: 'fungal',
  severity: 'high',
  season: 'রবি মৌসুম (ডিসেম্বর-মার্চ)',
  image: "https://img.rocket.new/generatedImages/rocket_gen_img_1e54dbf27-1764863282929.png",
  symptoms: 'পাতায় কমলা-বাদামি বা হলুদ রঙের গুঁড়ো গুঁড়ো দাগ দেখা যায়। দাগ ভেঙে মরিচার মতো গুঁড়ো বের হয়। গুরুতর আক্রমণে পাতা শুকিয়ে যায় এবং ফলন কমে।',
  causes: 'Puccinia spp. ছত্রাক। ঠান্ডা ও আর্দ্র আবহাওয়ায় (১৫-২০°C) দ্রুত ছড়ায়। বায়ুর মাধ্যমে বীজাণু ছড়িয়ে পড়ে।',
  treatment: 'প্রোপিকোনাজোল ২৫% EC (১ মিলি/লিটার) বা টেবুকোনাজোল ২৫% WG (১ গ্রাম/লিটার) স্প্রে করুন। রোগ দেখা দেওয়ার সাথে সাথে প্রয়োগ করুন।',
  organicTreatment: 'সালফার ৮০% WP (৩ গ্রাম/লিটার) স্প্রে করুন। বায়োকন্ট্রোল এজেন্ট ট্রাইকোডার্মা ব্যবহার করুন।',
  prevention: [
  'রোগ প্রতিরোধী জাত ব্যবহার করুন (BARI Gom-26, BARI Gom-30)',
  'সঠিক সময়ে বীজ বপন করুন',
  'সুষম সার ব্যবস্থাপনা মেনে চলুন',
  'আক্রান্ত গাছের অবশিষ্টাংশ পুড়িয়ে ফেলুন'],

  affectedParts: ['পাতা', 'কাণ্ড', 'শীষ']
},
{
  id: '6',
  name: 'Jute Stem Rot',
  nameBn: 'পাটের কাণ্ড পচা রোগ',
  crop: 'jute',
  cropBn: 'পাট',
  category: 'fungal',
  severity: 'high',
  season: 'খরিফ-১ (মার্চ-জুন)',
  image: "https://images.unsplash.com/photo-1712899322420-8ad2c6156df9",
  symptoms: 'কাণ্ডের গোড়ায় বাদামি পচন দেখা যায়। আক্রান্ত স্থান নরম ও পানি ভেজা হয়ে যায়। গাছ হেলে পড়ে এবং মারা যায়। পাতা হলুদ হয়ে ঝরে পড়ে।',
  causes: 'Macrophomina phaseolina ও Sclerotium rolfsii ছত্রাক। মাটিতে অতিরিক্ত আর্দ্রতা এবং উচ্চ তাপমাত্রায় রোগ বেশি হয়।',
  treatment: 'কার্বেন্ডাজিম ৫০% WP (১ গ্রাম/লিটার) গাছের গোড়ায় স্প্রে করুন। আক্রান্ত গাছ দ্রুত সরিয়ে ফেলুন।',
  organicTreatment: 'ট্রাইকোডার্মা হার্জিয়ানাম মাটিতে প্রয়োগ করুন। নিম খৈল মাটিতে মিশিয়ে দিন।',
  prevention: [
  'বীজ শোধন করুন (কার্বেন্ডাজিম দিয়ে)',
  'জমিতে পানি জমতে দেবেন না',
  'সুষম সার ব্যবস্থাপনা মেনে চলুন',
  'ফসল পর্যায়ক্রমে চাষ করুন'],

  affectedParts: ['কাণ্ড', 'গোড়া', 'পাতা']
},
{
  id: '7',
  name: 'Mustard Aphid',
  nameBn: 'সরিষার জাব পোকা',
  crop: 'mustard',
  cropBn: 'সরিষা',
  category: 'pest',
  severity: 'high',
  season: 'রবি মৌসুম (ডিসেম্বর-ফেব্রুয়ারি)',
  image: "https://images.unsplash.com/photo-1608679657422-e3dad6bf0ffc",
  symptoms: 'কচি পাতা, ডগা ও ফুলে ছোট সবুজ-হলুদ পোকার ঝাঁক দেখা যায়। আক্রান্ত অংশ কুঁকড়িয়ে যায়। গাছ দুর্বল হয়ে পড়ে। মধু নিঃসরণে ছত্রাক জন্মায়।',
  causes: 'Lipaphis erysimi পোকা। ঠান্ডা ও শুষ্ক আবহাওয়ায় দ্রুত বংশবৃদ্ধি ঘটে। জানুয়ারি-ফেব্রুয়ারি মাসে সবচেয়ে বেশি আক্রমণ হয়।',
  treatment: 'ডাইমেথোয়েট ৪০% EC (২ মিলি/লিটার) বা ইমিডাক্লোপ্রিড ৭০% WG (০.০৫ গ্রাম/লিটার) স্প্রে করুন।',
  organicTreatment: 'নিম তেল (৫ মিলি/লিটার) + সাবান পানি স্প্রে করুন। লেডিবার্ড বিটল প্রাকৃতিক শত্রু সংরক্ষণ করুন।',
  prevention: [
  'সঠিক সময়ে বীজ বপন করুন (অক্টোবর-নভেম্বর)',
  'নিয়মিত জমি পর্যবেক্ষণ করুন',
  'আক্রান্ত অংশ কেটে ফেলুন',
  'রোগ প্রতিরোধী জাত ব্যবহার করুন'],

  affectedParts: ['পাতা', 'ডগা', 'ফুল', 'ফল']
},
{
  id: '8',
  name: 'Maize Stem Borer',
  nameBn: 'ভুট্টার কাণ্ড ছিদ্রকারী পোকা',
  crop: 'maize',
  cropBn: 'ভুট্টা',
  category: 'pest',
  severity: 'high',
  season: 'খরিফ মৌসুম',
  image: "https://images.unsplash.com/photo-1730417056677-becf733c26bd",
  symptoms: 'পাতায় সারিবদ্ধ ছোট ছিদ্র দেখা যায়। কাণ্ডে ছিদ্র করে ভেতরে খায়। ডেড হার্ট (মাঝের পাতা শুকিয়ে যায়) দেখা যায়। গাছ ভেঙে পড়তে পারে।',
  causes: 'Chilo partellus পোকার শুঁয়োপোকা। উষ্ণ ও আর্দ্র আবহাওয়ায় বেশি আক্রমণ হয়।',
  treatment: 'কার্বোফুরান ৩জি (৩৩ কেজি/হেক্টর) গাছের কেন্দ্রে প্রয়োগ করুন। ক্লোরপাইরিফস ২০% EC (২ মিলি/লিটার) স্প্রে করুন।',
  organicTreatment: 'ট্রাইকোগ্রামা পরজীবী ব্যবহার করুন। নিম তেল স্প্রে করুন। আলোক ফাঁদ ব্যবহার করুন।',
  prevention: [
  'সঠিক সময়ে বীজ বপন করুন',
  'আক্রান্ত গাছের অবশিষ্টাংশ পুড়িয়ে ফেলুন',
  'ফসল পর্যায়ক্রমে চাষ করুন',
  'রোগ প্রতিরোধী জাত ব্যবহার করুন'],

  affectedParts: ['পাতা', 'কাণ্ড', 'মোচা']
},
{
  id: '9',
  name: 'Bacterial Leaf Blight of Rice',
  nameBn: 'ধানের ব্যাকটেরিয়াল পাতা পোড়া রোগ',
  crop: 'rice',
  cropBn: 'ধান',
  category: 'bacterial',
  severity: 'high',
  season: 'খরিফ-২ (আমন মৌসুম)',
  image: "https://img.rocket.new/generatedImages/rocket_gen_img_1d006e3b0-1775576634117.png",
  symptoms: 'পাতার কিনারা থেকে হলুদ-বাদামি রঙের পোড়া দাগ শুরু হয়। দাগ ধীরে ধীরে পুরো পাতায় ছড়িয়ে পড়ে। সকালে পাতার কিনারায় ব্যাকটেরিয়ার ফোঁটা দেখা যায়।',
  causes: 'Xanthomonas oryzae pv. oryzae ব্যাকটেরিয়া। বন্যা, ঝড়, অতিরিক্ত নাইট্রোজেন সার এবং উচ্চ তাপমাত্রায় দ্রুত ছড়ায়।',
  treatment: 'কপার অক্সিক্লোরাইড ৫০% WP (২.৫ গ্রাম/লিটার) স্প্রে করুন। স্ট্রেপ্টোমাইসিন সালফেট ব্যবহার করুন।',
  organicTreatment: 'বোর্দো মিশ্রণ (১%) স্প্রে করুন। আক্রান্ত গাছের পাতা কেটে ফেলুন।',
  prevention: [
  'রোগ প্রতিরোধী জাত ব্যবহার করুন (BRRI dhan28, BRRI dhan47)',
  'অতিরিক্ত নাইট্রোজেন সার পরিহার করুন',
  'বন্যার পানি দ্রুত নিষ্কাশন করুন',
  'বীজ শোধন করুন'],

  affectedParts: ['পাতা']
},
{
  id: '10',
  name: 'Eggplant Fruit and Shoot Borer',
  nameBn: 'বেগুনের ডগা ও ফল ছিদ্রকারী পোকা',
  crop: 'eggplant',
  cropBn: 'বেগুন',
  category: 'pest',
  severity: 'critical',
  season: 'সারা বছর',
  image: "https://img.rocket.new/generatedImages/rocket_gen_img_18f2f913f-1775576634388.png",
  symptoms: 'কচি ডগা শুকিয়ে যায় (ডেড হার্ট)। ফলে ছিদ্র দেখা যায় এবং ভেতরে পোকার মল থাকে। আক্রান্ত ফল খাওয়ার অযোগ্য হয়ে পড়ে।',
  causes: 'Leucinodes orbonalis পোকার শুঁয়োপোকা। সারা বছর আক্রমণ করে তবে শুষ্ক মৌসুমে বেশি।',
  treatment: 'স্পিনোসাড ৪৫% SC (০.৩ মিলি/লিটার) বা ইমামেকটিন বেনজোয়েট ৫% SG (০.৪ গ্রাম/লিটার) স্প্রে করুন।',
  organicTreatment: 'ফেরোমন ফাঁদ ব্যবহার করুন। নিম তেল স্প্রে করুন। আক্রান্ত ডগা ও ফল সংগ্রহ করে নষ্ট করুন।',
  prevention: [
  'নিয়মিত আক্রান্ত ডগা ও ফল সংগ্রহ করুন',
  'ফেরোমন ফাঁদ স্থাপন করুন',
  'Bt (Bacillus thuringiensis) জৈব কীটনাশক ব্যবহার করুন',
  'রোগ প্রতিরোধী জাত ব্যবহার করুন'],

  affectedParts: ['ডগা', 'ফল', 'কাণ্ড']
},
{
  id: '11',
  name: 'Mango Anthracnose',
  nameBn: 'আমের অ্যানথ্রাকনোজ রোগ',
  crop: 'mango',
  cropBn: 'আম',
  category: 'fungal',
  severity: 'medium',
  season: 'বর্ষা মৌসুম (মে-আগস্ট)',
  image: "https://images.unsplash.com/photo-1728383657309-f106a1e20cdc",
  symptoms: 'পাতায় কালো-বাদামি অনিয়মিত দাগ দেখা যায়। ফুলে কালো দাগ হয়ে ফুল ঝরে পড়ে। ফলে কালো দাগ হয় এবং পচন ধরে। কচি পাতা কালো হয়ে মরে যায়।',
  causes: 'Colletotrichum gloeosporioides ছত্রাক। বর্ষা মৌসুমে উচ্চ আর্দ্রতায় দ্রুত ছড়ায়।',
  treatment: 'কার্বেন্ডাজিম ৫০% WP (১ গ্রাম/লিটার) বা ম্যানকোজেব ৮০% WP (২.৫ গ্রাম/লিটার) স্প্রে করুন। ফুল আসার আগে ও পরে প্রয়োগ করুন।',
  organicTreatment: 'বোর্দো মিশ্রণ (১%) স্প্রে করুন। আক্রান্ত পাতা ও ফল সংগ্রহ করে নষ্ট করুন।',
  prevention: [
  'বাগান পরিষ্কার রাখুন',
  'আক্রান্ত শাখা ছেঁটে ফেলুন',
  'ফুল আসার আগে প্রতিরোধমূলক স্প্রে করুন',
  'সুষম সার ব্যবস্থাপনা মেনে চলুন'],

  affectedParts: ['পাতা', 'ফুল', 'ফল', 'শাখা']
},
{
  id: '12',
  name: 'Onion Purple Blotch',
  nameBn: 'পেঁয়াজের পার্পল ব্লচ রোগ',
  crop: 'onion',
  cropBn: 'পেঁয়াজ',
  category: 'fungal',
  severity: 'medium',
  season: 'রবি মৌসুম',
  image: "https://img.rocket.new/generatedImages/rocket_gen_img_1f0489948-1775576640106.png",
  symptoms: 'পাতায় সাদা-বেগুনি রঙের দাগ দেখা যায়। দাগের চারপাশে হলুদ বলয় থাকে। গুরুতর আক্রমণে পাতা শুকিয়ে যায় এবং কন্দের বৃদ্ধি কমে।',
  causes: 'Alternaria porri ছত্রাক। উচ্চ আর্দ্রতা ও মাঝারি তাপমাত্রায় দ্রুত ছড়ায়।',
  treatment: 'ইপ্রোডিওন ৫০% WP (১.৫ গ্রাম/লিটার) বা ম্যানকোজেব ৮০% WP (২.৫ গ্রাম/লিটার) স্প্রে করুন।',
  organicTreatment: 'বোর্দো মিশ্রণ স্প্রে করুন। আক্রান্ত পাতা সরিয়ে ফেলুন।',
  prevention: [
  'রোগমুক্ত বীজ ব্যবহার করুন',
  'সুষম সার ব্যবস্থাপনা মেনে চলুন',
  'জমিতে পানি জমতে দেবেন না',
  'ফসল পর্যায়ক্রমে চাষ করুন'],

  affectedParts: ['পাতা', 'কন্দ']
}];


const CATEGORY_CONFIG: Record<string, {label: string;color: string;}> = {
  fungal: { label: 'ছত্রাকজনিত', color: 'bg-orange-100 text-orange-700 border-orange-200' },
  bacterial: { label: 'ব্যাকটেরিয়াজনিত', color: 'bg-blue-100 text-blue-700 border-blue-200' },
  viral: { label: 'ভাইরাসজনিত', color: 'bg-purple-100 text-purple-700 border-purple-200' },
  pest: { label: 'পোকামাকড়', color: 'bg-red-100 text-red-700 border-red-200' },
  nutritional: { label: 'পুষ্টিঘাটতি', color: 'bg-yellow-100 text-yellow-700 border-yellow-200' }
};

const SEVERITY_CONFIG: Record<string, {label: string;color: string;}> = {
  low: { label: 'কম', color: 'bg-green-100 text-green-700' },
  medium: { label: 'মাঝারি', color: 'bg-yellow-100 text-yellow-700' },
  high: { label: 'বেশি', color: 'bg-orange-100 text-orange-700' },
  critical: { label: 'জরুরি', color: 'bg-red-100 text-red-700' }
};

const CROP_LABELS: Record<string, string> = {
  rice: 'ধান', potato: 'আলু', tomato: 'টমেটো', wheat: 'গম',
  jute: 'পাট', maize: 'ভুট্টা', mustard: 'সরিষা', eggplant: 'বেগুন',
  mango: 'আম', onion: 'পেঁয়াজ'
};

export default function DiseaseLibraryPage() {
  const { profile } = useAuth();
  const role = (profile?.role === 'admin' ? 'admin' : 'farmer') as 'farmer' | 'admin';
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCrop, setSelectedCrop] = useState('all');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const allCrops = useMemo(() => Array.from(new Set(DISEASES.map((d) => d.crop))), []);

  const filtered = useMemo(() => {
    return DISEASES.filter((d) => {
      const matchCrop = selectedCrop === 'all' || d.crop === selectedCrop;
      const matchCat = selectedCategory === 'all' || d.category === selectedCategory;
      const q = searchQuery.toLowerCase();
      const matchSearch = !q || d.name.toLowerCase().includes(q) || d.nameBn.includes(q) ||
      d.cropBn.includes(q) || d.symptoms.includes(q);
      return matchCrop && matchCat && matchSearch;
    });
  }, [searchQuery, selectedCrop, selectedCategory]);

  return (
    <div className="flex min-h-screen bg-gray-50">
      <DashboardSidebar role={role} mobileOpen={mobileOpen} setMobileOpen={setMobileOpen} />
      <div className="flex-1 flex flex-col min-w-0">
        <DashboardTopbar
          onMenuClick={() => setMobileOpen(true)}
          title="রোগ লাইব্রেরি"
          mobileMenuOpen={mobileOpen}
          setMobileMenuOpen={setMobileOpen} />
        
        <PageTransition>
          <main className="flex-1 p-4 lg:p-6 space-y-5 overflow-y-auto">

            {/* Header */}
            <div className="bg-gradient-to-r from-emerald-700 to-green-600 rounded-2xl p-5 lg:p-7 text-white">
              <div className="flex items-center gap-3 mb-2">
                <BookOpen size={24} className="opacity-90" />
                <h1 className="text-xl lg:text-2xl font-bold">বাংলাদেশের উদ্ভিদ রোগ লাইব্রেরি</h1>
              </div>
              <p className="text-green-100 text-sm lg:text-base max-w-2xl">
                বাংলাদেশের ফসলে সাধারণত দেখা যায় এমন সকল রোগ ও পোকামাকড়ের বিস্তারিত তথ্য, ছবি এবং চিকিৎসা পদ্ধতি।
              </p>
              <div className="mt-4 relative max-w-xl">
                <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-green-300" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="রোগের নাম বা ফসল খুঁজুন..."
                  className="w-full pl-9 pr-9 py-2.5 rounded-xl bg-white/20 backdrop-blur-sm border border-white/30 text-white placeholder-green-200 text-sm focus:outline-none focus:ring-2 focus:ring-white/50" />
                
                {searchQuery &&
                <button onClick={() => setSearchQuery('')} className="absolute right-3 top-1/2 -translate-y-1/2">
                    <X size={14} className="text-green-200 hover:text-white" />
                  </button>
                }
              </div>
            </div>

            {/* Filters */}
            <div className="flex flex-col gap-3">
              <div className="flex items-center gap-2 flex-wrap">
                <Filter size={14} className="text-gray-500 shrink-0" />
                <span className="text-xs text-gray-500 font-medium">ফসল:</span>
                <div className="flex gap-1.5 flex-wrap">
                  <button onClick={() => setSelectedCrop('all')} className={`px-3 py-1 rounded-full text-xs font-medium transition-colors ${selectedCrop === 'all' ? 'bg-green-600 text-white' : 'bg-white text-gray-600 border border-gray-200 hover:border-green-300'}`}>সব</button>
                  {allCrops.map((crop) =>
                  <button key={crop} onClick={() => setSelectedCrop(crop)} className={`px-3 py-1 rounded-full text-xs font-medium transition-colors ${selectedCrop === crop ? 'bg-green-600 text-white' : 'bg-white text-gray-600 border border-gray-200 hover:border-green-300'}`}>
                      {CROP_LABELS[crop] || crop}
                    </button>
                  )}
                </div>
              </div>
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-xs text-gray-500 font-medium ml-5">ধরন:</span>
                <div className="flex gap-1.5 flex-wrap">
                  <button onClick={() => setSelectedCategory('all')} className={`px-3 py-1 rounded-full text-xs font-medium transition-colors ${selectedCategory === 'all' ? 'bg-emerald-600 text-white' : 'bg-white text-gray-600 border border-gray-200 hover:border-emerald-300'}`}>সব</button>
                  {Object.entries(CATEGORY_CONFIG).map(([key, val]) =>
                  <button key={key} onClick={() => setSelectedCategory(key)} className={`px-3 py-1 rounded-full text-xs font-medium transition-colors ${selectedCategory === key ? 'bg-emerald-600 text-white' : 'bg-white text-gray-600 border border-gray-200 hover:border-emerald-300'}`}>
                      {val.label}
                    </button>
                  )}
                </div>
              </div>
            </div>

            <p className="text-sm text-gray-500">{filtered.length}টি রোগ পাওয়া গেছে</p>

            {/* Disease Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
              {filtered.map((disease) => {
                const cat = CATEGORY_CONFIG[disease.category];
                const sev = SEVERITY_CONFIG[disease.severity];
                const isExpanded = expandedId === disease.id;
                return (
                  <div key={disease.id} className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden hover:shadow-md transition-shadow">
                    {/* Image */}
                    <div className="relative h-44 bg-gray-100 overflow-hidden">
                      <img
                        src={disease.image}
                        alt={`${disease.nameBn} - ${disease.name} রোগের ছবি`}
                        className="w-full h-full object-cover"
                        onError={(e) => {
                          (e.target as HTMLImageElement).src = 'https://images.unsplash.com/photo-1416879595882-3373a0480b5b?w=400&h=200&fit=crop';
                        }} />
                      
                      <div className="absolute top-2 left-2 flex gap-1.5 flex-wrap">
                        <span className={`text-xs px-2 py-0.5 rounded-full border font-medium ${cat.color}`}>{cat.label}</span>
                        <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${sev.color}`}>{sev.label}</span>
                      </div>
                    </div>

                    {/* Content */}
                    <div className="p-4">
                      <div className="mb-3">
                        <h3 className="font-bold text-gray-900 text-base leading-tight">{disease.nameBn}</h3>
                        <p className="text-xs text-gray-400 mt-0.5">{disease.name}</p>
                        <div className="flex items-center gap-2 mt-2 flex-wrap">
                          <span className="text-xs bg-green-50 text-green-700 px-2 py-0.5 rounded-full font-medium">{disease.cropBn}</span>
                          <span className="text-xs text-gray-400">{disease.season}</span>
                        </div>
                      </div>

                      {/* Symptoms preview */}
                      <p className="text-xs text-gray-600 leading-relaxed line-clamp-2 mb-3">{disease.symptoms}</p>

                      {/* Affected parts */}
                      <div className="flex gap-1 flex-wrap mb-3">
                        {disease.affectedParts.map((part) =>
                        <span key={part} className="text-xs bg-amber-50 text-amber-700 px-2 py-0.5 rounded-full">{part}</span>
                        )}
                      </div>

                      {/* Expand button */}
                      <button
                        onClick={() => setExpandedId(isExpanded ? null : disease.id)}
                        className="w-full flex items-center justify-center gap-1.5 py-2 rounded-xl bg-green-50 text-green-700 text-xs font-semibold hover:bg-green-100 transition-colors">
                        
                        {isExpanded ?
                        <><ChevronUp size={14} /> কম দেখুন</> :

                        <><ChevronDown size={14} /> বিস্তারিত দেখুন</>
                        }
                      </button>

                      {/* Expanded content */}
                      {isExpanded &&
                      <div className="mt-4 space-y-4 border-t border-gray-100 pt-4">
                          <div>
                            <p className="text-xs font-bold text-gray-500 uppercase tracking-wide mb-1.5">লক্ষণসমূহ</p>
                            <p className="text-sm text-gray-700 bg-amber-50 border border-amber-100 rounded-xl px-3 py-2 leading-relaxed">{disease.symptoms}</p>
                          </div>
                          <div>
                            <p className="text-xs font-bold text-gray-500 uppercase tracking-wide mb-1.5">কারণ</p>
                            <p className="text-sm text-gray-700 leading-relaxed">{disease.causes}</p>
                          </div>
                          <div>
                            <p className="text-xs font-bold text-blue-600 uppercase tracking-wide mb-1.5">🧪 রাসায়নিক চিকিৎসা</p>
                            <p className="text-sm text-gray-700 bg-blue-50 border border-blue-100 rounded-xl px-3 py-2 leading-relaxed">{disease.treatment}</p>
                          </div>
                          <div>
                            <p className="text-xs font-bold text-emerald-600 uppercase tracking-wide mb-1.5">🌿 জৈব চিকিৎসা</p>
                            <p className="text-sm text-gray-700 bg-emerald-50 border border-emerald-100 rounded-xl px-3 py-2 leading-relaxed">{disease.organicTreatment}</p>
                          </div>
                          <div>
                            <p className="text-xs font-bold text-gray-500 uppercase tracking-wide mb-2">প্রতিরোধ পদ্ধতি</p>
                            <ul className="space-y-1.5">
                              {disease.prevention.map((tip, i) =>
                            <li key={i} className="flex items-start gap-2 text-sm text-gray-700">
                                  <CheckCircle size={14} className="text-green-500 mt-0.5 shrink-0" />
                                  {tip}
                                </li>
                            )}
                            </ul>
                          </div>
                        </div>
                      }
                    </div>
                  </div>);

              })}
            </div>

            {filtered.length === 0 &&
            <div className="text-center py-16 text-gray-400">
                <Leaf size={48} className="mx-auto mb-3 opacity-30" />
                <p className="text-lg font-medium">কোনো রোগ পাওয়া যায়নি</p>
                <p className="text-sm mt-1">অন্য কীওয়ার্ড দিয়ে খুঁজুন</p>
              </div>
            }
          </main>
        </PageTransition>
      </div>
    </div>);

}
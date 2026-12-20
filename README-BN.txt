# Survey Data Processor — উন্নত প্রোটোটাইপ

## কী করতে পারবে
- Kolida TXT ফাইলের `08TP` পয়েন্ট রেকর্ড পড়া
- ৫ কলামের CSV পড়া: Point, Easting, Northing, Elevation, Description
- নতুন Point Number নির্ধারণ
- Meter ↔ Feet রূপান্তর এবং ঐচ্ছিক Elevation Offset
- Survey Code যোগ/সম্পাদনা/মুছে ফেলা/Active করা
- LINE STYLE SETTINGS থেকে Code অনুযায়ী Layer Name, Color, Line Type এবং Lineweight (0.05–5.00 mm) নির্ধারণ
- Live Preview এবং সেটিংস ডিভাইসের Local Storage-এ সংরক্ষণ
- Processed CSV এবং styled DXF export; DXF-এ Layer color, linetype ও lineweight লেখা হয়

## চালানোর নিয়ম
1. ZIP Extract করুন।
2. HTTPS hosting-এ ফাইলগুলো রাখুন; PWA/offline সুবিধার জন্য HTTPS প্রয়োজন।
3. TXT বা CSV বেছে Load File চাপুন।
4. Input/Output unit, starting point number এবং প্রয়োজন হলে offset ঠিক করুন।
5. LINE STYLE SETTINGS-এ প্রতিটি Code-এর style নির্ধারণ করে Save Style চাপুন।
6. Process Data চাপুন।
7. CSV অথবা Styled DXF Export করুন।

## গুরুত্বপূর্ণ সীমাবদ্ধতা
- এটি এখনো প্রাথমিক prototype; DWG নমুনার layer, block, symbol এবং line-connection logic যাচাই করা বাকি।
- বর্তমান TXT parser `08TP` point record এবং নমুনার নির্দিষ্ট format ধরে তৈরি।
- DXF export-এ Survey Code অনুযায়ী Layer/Color/Linetype/Lineweight সংজ্ঞায়িত হয়; কিন্তু Boundary, Building, Drain ইত্যাদির প্রকৃত সংযোগরেখা এখনো স্বয়ংক্রিয়ভাবে আঁকা হয় না।
- প্রকৃত রেখা আঁকার নিয়ম নির্ধারণ করতে আপনার DWG/সার্ভে ড্রয়িং নমুনা দরকার।
- CSV-তে Elevation-এর অতিরিক্ত offset কেন আছে তা নিশ্চিত নয়; তাই default offset 0 রাখা হয়েছে।
- ডেটা ব্রাউজারেই প্রসেস হয়; কোনো সার্ভারে আপলোড হয় না।

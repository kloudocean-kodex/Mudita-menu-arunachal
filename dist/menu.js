/* Source prices are in rupees. A null price must be confirmed with staff.
   Per item: display name, price, menu type (v/n/?), optional portion, photo, optional search words. */
const menu = [
  {tab:'Himalayan', title:['Himalayan','favourites'], groups:[
    ['Momos',0,'Steamed or fried. Try a cup of lemon tea alongside.',[
      ['Steamed Veg Momos',150,'v','',5,'dumplings'],['Fried Veg Momos',180,'v','',5,'dumplings'],
      ['Steamed Non-Veg Momos',200,'n','',5,'dumplings'],['Fried Non-Veg Momos',230,'n','',5,'dumplings']]],
    ['Thukpa',1,'A warming bowl of noodle soup for a cool Dirang day.',[
      ['Veg Thukpa',180,'v','',5,'noodle soup'],['Chicken Thukpa',250,'n','',5,'noodle soup'],['Pork Thukpa',270,'n','',5,'noodle soup']]]
  ]},
  {tab:'Starters', title:['To','start'],groups:[
    ['Vegetarian',3,'Pakoras, crispy corn and dry chilli mushrooms.',[
      ['Onion Pakora',150,'v','',3],['Paneer Pakora',200,'v','',3],['French Fries',180,'v','',3],['Crispy Corn Chilli',200,'v','',3],['Baby Corn Chilli',200,'v','',3],['Mushroom Chilli Dry',280,'v','',3]]],
    ['Chicken & pork',-1,'From chicken fingers to pork chilli.',[
      ['Chicken Nuggets',300,'n','',3],['Chicken Fingers',320,'n','',3],["Chilli Chicken Dry",320,'n','',3],['Dragon Chicken',320,'n','',3],['Chicken Pakora',280,'n','',3],['Pork Chilli',340,'n','',3],['Chicken Lollipop Dry',350,'n','',3]]]
  ]},
  {tab:'Soups', title:['Hot','soups'],groups:[
    ['Vegetarian',4,'Clear, hot and sour, or a bowl of sweet corn.',[
      ['Veg Soup',100,'v','',5],['Veg Clear Soup',100,'v','',5],['Veg Hot & Sour Soup',120,'v','',5],['Veg Mushroom Soup',120,'v','',5],['Veg Manchow Soup',120,'v','',5],['Sweet Corn Soup',120,'v','',5],['Tomato Soup',140,'v','',5]]],
    ['Chicken',-1,'Five ways to start with chicken.',[
      ['Chicken Soup',150,'n','',5],['Chicken Clear Soup',130,'n','',5],['Chicken Hot & Sour Soup',160,'n','',5],['Chicken Mushroom Soup',180,'n','',5],['Chicken Manchow Soup',160,'n','',5]]]
  ]},
  {tab:'Mains',title:['Main','course'],groups:[
    ['Vegetarian',5,'Try paneer butter masala with a butter roti.',[
      ['Mix Veg',200,'v','',4,'mixed vegetables'],['Aloo Jeera',150,'v','',4],['Paneer Butter Masala',350,'v','',4],['Karai Paneer',350,'v','',4,'kadai kadhai'],['Matar Paneer',350,'v','',4,'mutter'],['Shahi Paneer',420,'v','',4],['Aloo Matar Paneer',350,'v','',4]]],
    ['Chicken, fish & egg',-1,'Pair a curry with jeera rice or plain roti.',[
      ['Butter Chicken',350,'n','',4],['Karai Chicken',340,'n','',4,'kadai kadhai'],['Chicken Dopiaza',300,'n','',4,'do pyaza'],['Chicken Masala',320,'n','',4],['Chicken Handi',380,'n','',4],['Fish Curry',450,'n','3 pcs',4],['Egg Curry',200,'n','',4]]]
  ]},
  {tab:'Wok',title:['From the','wok'],groups:[
    ['Noodles & fried rice',6,'Hakka noodles or fried rice for the table.',[
      ['Veg Noodles',170,'v','',4],['Veg Hakka Noodles',180,'v','',4],['Veg Fried Rice',180,'v','',5],['Mixed Hakka Noodles',260,'?','Ask about ingredients',5],['Chicken Noodles',240,'n','',4],['Chicken Hakka Noodles',250,'n','',4],['Chicken Fried Rice',250,'n','',5]]],
    ['Chilli & grills',-1,'Choose a gravy to go with your noodles.',[
      ['Mushroom Chilli Gravy',250,'v','',5],['Chilli Chicken Gravy',350,'n','',5],['Drums of Heaven',380,'n','',5,'chicken'],['Chicken Lollipop',350,'n','',5],['Barbecue Chicken',400,'n','',5,'bbq']]]
  ]},
  {tab:'Sides',title:['Breads','& sides'],groups:[
    ['Roti & paratha',7,'Plain, butter or ghee. Portions are listed below.',[
      ['Plain Roti',15,'v','1 pc',3],['Butter Roti',25,'v','1 pc',3],['Ghee Roti',30,'v','1 pc',3],['Plain Paratha',60,'v','1 pc',3],['Aloo Paratha',120,'v','2 pcs',3],['Paneer Paratha',150,'v','1 pc',3],['Puri Sabji',100,'v','3 pcs',3,'poori sabzi']]],
    ['Dal, rice & salad',-1,'Dal tarka and steamed rice make a simple pair.',[
      ['Dal Fry',180,'v','',4],['Dal Tarka',200,'v','',4,'tadka'],['Plain Rice',100,'v','',4],['Jeera Rice',150,'v','',4],['Steamed Rice',120,'v','',4],['Green Salad',140,'v','',4]]]
  ]},
  {tab:'Desserts',title:['Something','sweet'],groups:[
    ['Indian sweets',8,'Two pieces in each serving.',[
      ['Gulab Jamun',40,'v','2 pcs',4],['Rasgulla',40,'v','2 pcs',4]]]
  ]},
  {tab:'Drinks',title:['Tea, coffee','& shakes'],groups:[
    ['Hot drinks',2,'From black tea to lemon, honey and ginger.',[
      ['Black Tea',30,'v','',3,'chai'],['Lemon Tea',30,'v','',3,'chai'],['Milk Tea',50,'v','',3,'chai'],['Lemon Honey Ginger Tea',50,'v','',3,'chai'],['Green Tea',50,'v','',3,'chai'],['Black Coffee',60,'v','',3],['Milk Coffee',100,'v','',3]]],
    ['Shakes',-1,'Ask your server for today’s prices.',[
      ['Strawberry Shake',null,'v','',3],['Banana Shake',null,'v','',3],['Chocolate Shake',null,'v','',3],['Mango Shake',null,'v','',3],['Milk Shake',null,'v','',3]]]
  ]}
];

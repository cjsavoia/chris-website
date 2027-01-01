insert into area (name, within, country) values
  ('Boston', 'Massachusetts', 'United States'),
  ('Massachusetts', 'United States', 'United States'),
  ('Martha’s Vineyard', 'Massachusetts', 'United States'),
  ('Providence', 'Rhode Island', 'United States'),
  ('Connecticut', 'United States', 'United States'),
  ('Maine', 'United States', 'United States'),
  ('Vermont', 'United States', 'United States'),
  ('New Hampshire', 'United States', 'United States'),
  ('New York City', 'New York', 'United States'),
  ('Upstate New York', 'United States', 'United States'),
  ('New Jersey', 'United States', 'United States'),
  ('Philadelphia', 'Pennsylvania', 'United States'),
  ('Outer Banks', 'North Carolina', 'United States'),
  ('Raleigh', 'North Carolina', 'United States'),
  ('Asheville', 'North Carolina', 'United States'),
  ('Virginia', 'United States', 'United States'),
  ('Myrtle Beach', 'South Carolina', 'United States'),
  ('South Carolina', 'United States', 'United States'),
  ('Atlanta', 'Georgia', 'United States'),
  ('Florida', 'United States', 'United States'),
  ('Key West', 'Florida', 'United States'),
  ('Nashville', 'Tennessee', 'United States'),
  ('New Orleans', 'Louisiana', 'United States'),
  ('Austin', 'Texas', 'United States'),
  ('Dallas', 'Texas', 'United States'),
  ('Chicago', 'Illinois', 'United States'),
  ('Cincinnati', 'Ohio', 'United States'),
  ('Indianapolis', 'Indiana', 'United States'),
  ('Detroit', 'Michigan', 'United States'),
  ('Fort Collins', 'Colorado', 'United States'),
  ('Las Vegas', 'Nevada', 'United States'),
  ('Los Angeles', 'California', 'United States'),
  ('San Diego', 'California', 'United States'),
  ('Alaska', 'United States', 'United States'),
  ('Montréal', 'Canada', 'Canada'),
  ('Québec City', 'Canada', 'Canada'),
  ('Ottawa', 'Canada', 'Canada'),
  ('Monterrey', 'Mexico', 'Mexico'),
  ('Querétaro', 'Mexico', 'Mexico'),
  ('Cancún', 'Mexico', 'Mexico'),
  ('Dominican Republic', 'Caribbean', null),
  ('Paris', 'France', 'France'),
  ('Normandy', 'France', 'France'),
  ('South of France', 'France', 'France'),
  ('Barcelona', 'Spain', 'Spain'),
  ('Copenhagen', 'Denmark', 'Denmark'),
  ('Odense', 'Denmark', 'Denmark'),
  ('Dublin', 'Ireland', 'Ireland'),
  ('Galway and Clare', 'Ireland', 'Ireland'),
  ('Cork', 'Ireland', 'Ireland'),
  ('England', 'United Kingdom', 'United Kingdom'),
  ('Amsterdam', 'Netherlands', 'Netherlands'),
  ('Paros', 'Greece', 'Greece'),
  ('Lefkada', 'Greece', 'Greece'),
  ('Sicily', 'Italy', 'Italy'),
  ('Naples', 'Italy', 'Italy'),
  ('Florence', 'Italy', 'Italy'),
  ('Venice', 'Italy', 'Italy'),
  ('Trieste', 'Italy', 'Italy'),
  ('Slovenia', 'Europe', null),
  ('Istria', 'Croatia', 'Croatia'),
  ('Wisconsin', 'United States', 'United States'),
  ('Iowa', 'United States', 'United States'),
  ('San Francisco', 'California', 'United States'),
  ('Utah', 'United States', 'United States'),
  ('Missouri', 'United States', 'United States'),
  ('Kansas', 'United States', 'United States'),
  ('Oregon', 'United States', 'United States'),
  ('Michigan', 'United States', 'United States'),
  ('Kentucky', 'United States', 'United States'),
  ('Ohio', 'United States', 'United States'),
  ('Florida Panhandle', 'Florida', 'United States'),
  ('Alabama', 'United States', 'United States'),
  ('Pittsburgh', 'Pennsylvania', 'United States'),
  ('West Virginia', 'United States', 'United States'),
  ('New Mexico', 'United States', 'United States'),
  ('Minnesota', 'United States', 'United States'),
  ('Costa Rica', 'Central America', null),
  ('Puerto Rico', 'Caribbean', null),
  ('Milan', 'Italy', 'Italy'),
  ('Piedmont', 'Italy', 'Italy'),
  ('Veneto', 'Italy', 'Italy'),
  ('Singapore', 'Asia', null);

insert into place (area, name, kind, latitude, longitude, town, cuisine, note, closed) values
  ('Boston', 'Rowes Wharf', 'Travel', 42.356, -71.049, null, null, null, false),
  ('Boston', 'Long Wharf', 'Travel', 42.36, -71.048, null, null, null, false),
  ('Boston', 'Old State House', 'Sights', 42.359, -71.057, null, null, null, false),
  ('Boston', 'Faneuil Hall Marketplace', 'Sights', 42.36, -71.055, null, null, null, false),
  ('Boston', 'Cheers', 'Drinks', 42.356, -71.071, null, 'Pub', null, false),
  ('Boston', 'Rubato HK Café', 'Food', 42.273, -71.025, 'Quincy', 'Hong Kong style cafe', null, false),
  ('Boston', 'Roy’s Kabab', 'Food', 42.161, -70.903, 'Rockland', 'Lebanese', null, false),
  ('Boston', 'La Famiglia Giorgio’s', 'Food', 42.365, -71.056, null, 'Italian', 'Massive meatballs', false),
  ('Boston', 'Bova’s Bakery', 'Food', 42.365, -71.056, null, 'Bakery', 'Post Bar food open late get the Steak and Cheese croissant', false),
  ('Boston', 'Stanza Dei Sigari', 'Drinks', 42.364, -71.054, null, 'Cocktail bar', 'Cigars and Whiskey', false),
  ('Boston', 'Mike’s Pastry', 'Food', 42.364, -71.054, null, 'Dessert shop', 'Cannoli', false),
  ('Boston', 'Caffe Vittoria', 'Food', 42.364, -71.054, null, 'Italian', 'Espresso Martini', false),
  ('Boston', 'Arya Trattoria', 'Food', 42.363, -71.055, null, 'Italian', 'If you can get a table', false),
  ('Boston', 'Ducali Pizzeria & Bar', 'Food', 42.367, -71.058, null, 'Pizza', 'Strong drinks pre Celtics/Bruins', false),
  ('Boston', 'Bunratty Tavern', 'Drinks', 42.524, -71.103, 'Reading', 'Irish pub', null, false),
  ('Boston', 'The Bancroft', 'Food', 42.488, -71.223, 'Burlington', 'Steakhouse', null, false),
  ('Boston', 'Lyndell’s Bakery', 'Food', 42.4, -71.113, 'Somerville', 'Bakery', null, false),
  ('Boston', 'Piers Park', 'Sights', 42.365, -71.036, null, null, null, false),
  ('Boston', 'The Tall Ship Boston', 'Stays', 42.365, -71.041, null, null, null, false),
  ('Boston', 'Tony & Elaine’s', 'Food', 42.366, -71.058, null, 'Italian', null, false),
  ('Boston', 'Downeast Cider House', 'Drinks', 42.364, -71.032, 'East Boston', 'Bar', null, false),
  ('Boston', 'Santarpio’s Pizza', 'Food', 42.373, -71.035, null, 'Pizza', null, false),
  ('Boston', 'Aquitaine', 'Food', 42.344, -71.072, null, 'French', null, false),
  ('Boston', 'Improv Asylum', 'Sights', 42.363, -71.056, null, null, null, false),
  ('Boston', 'Taiyaki NYC - Boston', 'Food', 42.351, -71.045, null, 'Ice cream shop', null, false),
  ('Boston', 'Yaz’s Table', 'Food', 42.137, -70.95, 'Abington', 'Mediterranean', null, false),
  ('Boston', 'Zen Restaurant', 'Food', 42.358, -71.062, null, null, null, false),
  ('Boston', 'Rondo’s Submarine Sandwiches', 'Food', 42.341, -71.054, null, null, null, false),
  ('Boston', 'The Banshee', 'Drinks', 42.319, -71.057, null, 'Irish pub', null, false),
  ('Boston', 'Soup Shack Brookline', 'Food', 42.345, -71.127, 'Brookline', 'Ramen', null, false),
  ('Boston', 'Mortadella Head', 'Food', 42.397, -71.122, 'Somerville', 'Italian', null, false),
  ('Boston', 'Borrachito Taqueria & Spirits', 'Food', 42.35, -71.044, null, 'Taco', null, false),
  ('Boston', 'Fat Baby', 'Food', 42.335, -71.046, null, 'Sushi', null, false),
  ('Boston', 'Moko Japanese Cuisine', 'Food', 42.336, -71.038, null, 'Japanese', null, false),
  ('Boston', 'The Broadway', 'Food', 42.336, -71.036, null, 'American', null, false),
  ('Boston', 'Publico Street Bistro & Garden', 'Drinks', 42.337, -71.044, null, 'Cocktail bar', null, false),
  ('Boston', 'Local 149', 'Food', 42.333, -71.027, null, 'Gastropub', null, false),
  ('Boston', 'Sidewalk Cafe South Boston', 'Food', 42.335, -71.034, null, 'Cafe', null, false),
  ('Boston', 'My Diner', 'Food', 42.338, -71.042, null, 'Diner', null, false),
  ('Boston', 'High Street Place Food Hall', 'Food', 42.354, -71.056, null, null, null, false),
  ('Boston', '224 Boston Street Neighborhood Restaurant in Dorchester', 'Food', 42.322, -71.061, null, 'Comfort food', null, false),
  ('Boston', 'Buff’s Pub', 'Drinks', 42.357, -71.186, 'Newton', 'Sports bar', null, false),
  ('Boston', 'Fiorella’s Express', 'Food', 42.35, -71.168, 'Brighton', null, null, false),
  ('Boston', 'Shore Leave', 'Drinks', 42.345, -71.064, null, 'Tiki bar', null, false),
  ('Boston', 'Hunter’s Kitchen and Bar', 'Food', 42.335, -71.046, null, 'Southern', null, false),
  ('Boston', 'The Pour Yard', 'Drinks', 42.25, -70.994, 'Quincy', 'Cocktail bar', null, false),
  ('Boston', 'Break Rock Brewing', 'Drinks', 42.299, -71.031, 'Quincy', 'Brewery', null, false),
  ('Boston', 'Zaftigs Delicatessen', 'Food', 42.344, -71.124, 'Brookline', 'Delicatessen', 'Matzo ball soup', false),
  ('Boston', 'Biddy Early’s', 'Drinks', 42.355, -71.054, null, 'Irish pub', null, false),
  ('Boston', 'King & I', 'Food', 42.36, -71.071, null, 'Asian fusion', null, false),
  ('Boston', 'BRIX Wine Shop', 'Shops', 42.357, -71.052, null, null, 'Pick six wine', false),
  ('Boston', 'Peach Farm', 'Food', 42.351, -71.061, null, 'Chinese', null, false),
  ('Boston', 'Yvonne’s', 'Food', 42.355, -71.061, null, 'American', null, false),
  ('Boston', 'Ruckus', 'Food', 42.351, -71.061, null, 'Ramen', null, false),
  ('Boston', 'Crudo', 'Food', 42.364, -71.056, null, 'Japanese', null, false),
  ('Boston', 'Phở Pasteur', 'Food', 42.351, -71.063, null, 'Vietnamese', null, false),
  ('Boston', 'Jade Garden', 'Food', 42.351, -71.061, null, 'Chinese', null, false),
  ('Boston', 'Shojo', 'Food', 42.351, -71.061, null, 'Gastropub', null, false),
  ('Boston', 'Al’s South Street Cafe', 'Food', 42.352, -71.057, null, 'Salad bar', null, false),
  ('Boston', 'Trattoria Il Panino', 'Food', 42.364, -71.055, null, 'Italian', null, false),
  ('Boston', 'Modern Pastry - Underground', 'Food', 42.363, -71.055, null, null, null, false),
  ('Boston', 'Buttermilk & Bourbon', 'Food', 42.351, -71.078, null, 'Tapas bar', null, false),
  ('Boston', 'Country Kitchen', 'Food', 42.154, -71.247, 'Walpole', 'Donut shop', null, false),
  ('Boston', 'Taberna de Haro', 'Food', 42.346, -71.107, 'Brookline', 'Tapas bar', null, false),
  ('Boston', 'Houghton’s Pond', 'Sights', 42.207, -71.096, 'Milton', null, null, false),
  ('Boston', 'Brato Brewhouse & Kitchen', 'Drinks', 42.356, -71.148, null, 'Brewery', null, false),
  ('Boston', 'Neptune Oyster', 'Food', 42.363, -71.056, null, 'Seafood', null, false),
  ('Boston', 'Doughboy Donuts & Deli', 'Food', 42.34, -71.057, null, 'Donut shop', null, false),
  ('Boston', 'Jim’s Market', 'Food', 42.435, -71.096, 'Medford', 'Sandwich shop', 'Get the B-boy', false),
  ('Boston', 'El Centro Mexican Restaurant', 'Food', 42.339, -71.076, null, 'Mexican', null, false),
  ('Boston', 'The Red House Restaurant', 'Food', 42.372, -71.121, 'Cambridge', 'Seafood', null, false),
  ('Boston', 'Felipe’s Taqueria', 'Food', 42.373, -71.12, 'Cambridge', 'Mexican', null, false),
  ('Boston', 'Alden & Harlow', 'Food', 42.374, -71.121, 'Cambridge', 'American', null, false),
  ('Boston', 'Brass Union', 'Drinks', 42.38, -71.095, 'Somerville', 'Lounge', null, false),
  ('Boston', 'Smith & Wollensky', 'Food', 42.353, -71.052, null, 'Steakhouse', null, false),
  ('Boston', 'Mooo', 'Food', 42.358, -71.062, null, 'Steakhouse', null, false),
  ('Boston', 'District Kitchen', 'Food', 42.428, -71.074, 'Malden', 'Chinese', null, false),
  ('Boston', 'Commonwealth BBQ', 'Food', 42.051, -71.346, 'Wrentham', 'Barbecue', null, false),
  ('Boston', 'Assaggio', 'Food', 42.365, -71.054, null, 'Italian', null, false),
  ('Boston', 'Antico Forno', 'Food', 42.364, -71.056, null, 'Italian', null, false),
  ('Boston', 'Lucca', 'Food', 42.363, -71.055, null, 'Italian', null, false),
  ('Boston', 'Formaggio Kitchen', 'Food', 42.381, -71.139, 'Cambridge', 'Specialty foods store', null, false),
  ('Boston', 'South Street Diner', 'Food', 42.35, -71.058, null, 'Diner', null, false),
  ('Boston', 'Dumpling Cafe', 'Food', 42.351, -71.063, null, 'Chinese', null, false),
  ('Boston', 'Volante Farms', 'Food', 42.293, -71.25, 'Needham', 'Farmers market', null, false);

insert into place (area, name, kind, latitude, longitude, town, cuisine, note, closed) values
  ('Massachusetts', 'Worcester', 'Towns', 42.263, -71.802, null, null, null, false),
  ('Massachusetts', 'Plymouth', 'Towns', 41.958, -70.667, null, null, null, false),
  ('Massachusetts', 'Beachcomber in Wellfleet', 'Sights', 41.944, -69.985, null, null, null, false),
  ('Massachusetts', 'Sagamore Beach', 'Towns', 41.798, -70.53, null, null, null, false),
  ('Massachusetts', 'Green Harbor', 'Towns', 42.078, -70.649, null, null, null, false),
  ('Massachusetts', 'Brant Rock', 'Towns', 42.086, -70.641, null, null, null, false),
  ('Massachusetts', 'Duxbury Beach', 'Sights', 42.042, -70.636, null, null, null, false),
  ('Massachusetts', 'Worcester Polytechnic Institute', 'Sights', 42.275, -71.806, null, null, null, false),
  ('Massachusetts', 'The Sole Proprietor', 'Food', 42.271, -71.807, 'Worcester', 'Seafood', null, false),
  ('Massachusetts', 'Worcester Public Market', 'Food', 42.256, -71.798, 'Worcester', 'Farmers market', null, false),
  ('Massachusetts', 'Polar Park', 'Sights', 42.257, -71.8, 'Worcester', null, null, false),
  ('Massachusetts', 'Mare E Monti', 'Food', 42.258, -71.786, 'Worcester', 'Italian', null, false),
  ('Massachusetts', 'Dino’s Restaurant', 'Food', 42.264, -71.777, 'Worcester', 'Italian', null, false),
  ('Massachusetts', 'Cafe Assisi', 'Food', 42.05, -71.346, 'Wrentham', 'Italian', 'Great Italian', false),
  ('Massachusetts', 'The Winsor House at Island Creek Oyster Farm', 'Food', 42.036, -70.673, 'Duxbury', 'Seafood', null, false),
  ('Massachusetts', 'Feng Sushi Restaurant', 'Food', 42.382, -71.569, 'Hudson', 'Sushi', null, false),
  ('Massachusetts', 'Hearth Artisan Bread', 'Food', 41.927, -70.646, 'Plymouth', 'Bakery', null, false),
  ('Massachusetts', 'The Riverhouse Cafe', 'Food', 42.835, -71.65, 'Milford', 'Cafe', null, false),
  ('Massachusetts', 'Cafe Deli', 'Food', 42.042, -70.888, 'Hanson', 'Delicatessen', null, false),
  ('Massachusetts', 'The Raw Bar at Island Creek Oyster Farm', 'Food', 42.036, -70.67, 'Duxbury', 'Seafood', null, false),
  ('Massachusetts', 'Su Casa', 'Food', 41.956, -70.665, 'Plymouth', 'Mexican', null, false),
  ('Massachusetts', 'French Memories', 'Food', 42.039, -70.671, 'Duxbury', 'Bakery', null, false),
  ('Massachusetts', 'Alley Kat Lane', 'Sights', 42.014, -70.73, 'Kingston', null, null, false),
  ('Massachusetts', 'Iron Duke Brewing', 'Drinks', 42.155, -72.475, 'Ludlow', 'Brewery', null, false),
  ('Massachusetts', 'Student Prince Cafe And Fort Restaurant', 'Food', 42.104, -72.594, 'Springfield', 'German', null, false),
  ('Massachusetts', 'Bernie’s Dining Depot', 'Food', 42.2, -72.565, 'Chicopee', 'Diner', null, false),
  ('Massachusetts', 'Weathervane Tavern', 'Food', 42.611, -70.876, 'Hamilton', 'American', null, false),
  ('Massachusetts', 'Filho’s Cucina', 'Food', 42.61, -71.574, 'Groton', 'Italian', null, false),
  ('Massachusetts', 'King Street Cafe', 'Food', 42.067, -71.398, 'Franklin', 'Cafe', null, false),
  ('Massachusetts', 'Joe’s Diner', 'Food', 42.31, -73.252, 'Lee', 'Diner', null, false);

insert into place (area, name, kind, latitude, longitude, town, cuisine, note, closed) values
  ('Martha’s Vineyard', 'Old House Pond', 'Sights', 41.431, -70.658, null, null, null, false),
  ('Martha’s Vineyard', 'Great Rock Bight Preserve', 'Sights', 41.38, -70.737, null, null, null, false),
  ('Martha’s Vineyard', 'Menemsha', 'Towns', 41.352, -70.764, null, null, null, false),
  ('Martha’s Vineyard', 'Oak Bluffs', 'Towns', 41.454, -70.562, null, null, null, false),
  ('Martha’s Vineyard', 'South Beach', 'Sights', 41.348, -70.529, null, null, null, false),
  ('Martha’s Vineyard', 'Watcha Pond', 'Sights', 41.351, -70.614, null, null, null, false),
  ('Martha’s Vineyard', 'Jaws Bridge', 'Sights', 41.416, -70.549, null, null, null, false),
  ('Martha’s Vineyard', 'ArtCliff Diner', 'Food', 41.453, -70.6, 'Vineyard Haven', 'Diner', null, false),
  ('Martha’s Vineyard', 'The Dockside Inn', 'Stays', 41.458, -70.558, 'Oak Bluffs', null, null, false),
  ('Martha’s Vineyard', 'Mansion House Inn on Martha’s Vineyard', 'Stays', 41.454, -70.603, 'Vineyard Haven', null, null, false),
  ('Martha’s Vineyard', 'Detente', 'Food', 41.39, -70.512, 'Edgartown', 'American', null, false),
  ('Martha’s Vineyard', 'The Seafood Shanty', 'Food', 41.389, -70.511, 'Edgartown', 'Seafood', null, false),
  ('Martha’s Vineyard', 'Fuller Street Beach', 'Sights', 41.397, -70.505, 'Edgartown', null, null, false),
  ('Martha’s Vineyard', 'Harbor View Hotel', 'Stays', 41.392, -70.507, 'Edgartown', null, null, false),
  ('Martha’s Vineyard', 'The Dunes', 'Food', 41.352, -70.515, 'Edgartown', 'American', null, false),
  ('Martha’s Vineyard', 'Farm Neck Cafe', 'Food', 41.437, -70.57, 'Oak Bluffs', 'American', null, false),
  ('Martha’s Vineyard', 'Wilson’s Landing Boat Ramp', 'Travel', 41.367, -70.55, 'Edgartown', null, null, false),
  ('Martha’s Vineyard', 'Menemsha Fish Market', 'Food', 41.354, -70.766, 'Chilmark', 'Fishmonger', null, false),
  ('Martha’s Vineyard', 'The Steamship Authority Vineyard Haven Terminal', 'Travel', 41.455, -70.601, 'Tisbury', null, null, false),
  ('Martha’s Vineyard', 'Woods Hole Terminal', 'Travel', 41.523, -70.67, 'Falmouth', null, null, false),
  ('Martha’s Vineyard', 'The Steamship Authority Oak Bluffs Terminal', 'Travel', 41.458, -70.556, 'Oak Bluffs', null, null, false),
  ('Martha’s Vineyard', 'Steamship Authority Palmer Avenue Lot', 'Travel', 41.561, -70.619, 'Falmouth', null, null, false);

insert into place (area, name, kind, latitude, longitude, town, cuisine, note, closed) values
  ('Providence', 'Champlin’s Seafood', 'Food', 41.377, -71.513, 'Narragansett', 'Seafood', null, false),
  ('Providence', 'Madeira Restaurant', 'Food', 41.814, -71.372, 'East Providence', 'Portuguese', null, false),
  ('Providence', '10 Rocks Tapas Bar & Restaurant', 'Food', 41.86, -71.399, 'Pawtucket', 'Tapas bar', 'Tapas and karaoke, get the octopus', false),
  ('Providence', 'Al Forno Restaurant', 'Food', 41.817, -71.401, null, 'Italian', 'Top Italian restaurant', false),
  ('Providence', 'The Hot Club', 'Food', 41.817, -71.402, null, 'Bar and grill', 'Best summer views of the water front. Old biker bar redone now in new vibes. Would take a good group of friends here for sunset.', false),
  ('Providence', 'Providence GPub', 'Food', 41.823, -71.41, null, 'Gastropub', 'Best bar in town, lots of bar games and great crowd. Try the basement then the rooftop', false),
  ('Providence', 'Nicks on Broadway', 'Food', 41.818, -71.435, null, 'American', 'Down the street from Julians, another great brunch spot', false),
  ('Providence', 'Ogie’s Trailer Park', 'Food', 41.817, -71.428, null, 'American', 'Hipster trailer park eclectic bar with great music and cocktails, and cheap beer!', false),
  ('Providence', 'Los Andes', 'Food', 41.833, -71.437, null, 'Peruvian', 'Best Peruvian food I’ve ever had', false),
  ('Providence', 'Julian’s', 'Food', 41.82, -71.428, null, 'Breakfast and brunch', 'Top spot for brunch', false),
  ('Providence', 'Bucktown', 'Food', 41.819, -71.426, null, 'Seafood', 'Glutinous and delicious fried chicken', false),
  ('Providence', 'Venda Ravioli', 'Food', 41.824, -71.427, null, 'Italian', 'Classic, must check out Italian bodega for great over the counter foods. Ask for the fresh ravioli to take home!', false),
  ('Providence', 'NAMI', 'Food', 41.823, -71.425, null, 'Sushi', 'Good sushi', false),
  ('Providence', 'White Electric Coffee', 'Food', 41.818, -71.42, null, 'Cafe', 'Great bagels', false),
  ('Providence', 'Massimo Ristorante', 'Food', 41.823, -71.422, null, 'Italian', null, false),
  ('Providence', 'The Eddy', 'Drinks', 41.823, -71.412, null, 'Cocktail bar', 'Best cocktails in town', false),
  ('Providence', 'Den Den Café Asiana', 'Food', 41.829, -71.408, null, 'Asian fusion', 'Top top', false),
  ('Providence', 'Den Den Korean Fried Chicken', 'Food', 41.828, -71.4, null, 'Korean', 'Top pick', false),
  ('Providence', 'PVDonuts', 'Food', 41.819, -71.4, null, 'Donut shop', null, false),
  ('Providence', 'Don Jose Tequilas Restaurant', 'Food', 41.824, -71.429, null, 'Mexican', null, false),
  ('Providence', 'Durk’s Bar•B•Q', 'Food', 41.822, -71.415, null, 'Barbecue', null, false),
  ('Providence', 'Tallulah’s Taqueria', 'Food', 41.827, -71.433, null, 'Taco', null, false),
  ('Providence', 'The Point Tavern', 'Food', 41.82, -71.397, null, 'Bar and grill', null, false),
  ('Providence', 'The Slow Rhode', 'Food', 41.819, -71.424, null, 'American', null, false),
  ('Providence', 'Cassarino’s Restaurant', 'Food', 41.823, -71.424, null, 'Italian', null, false);

insert into place (area, name, kind, latitude, longitude, town, cuisine, note, closed) values
  ('Connecticut', 'Zuppardi’s Apizza', 'Food', 41.274, -72.945, 'West Haven', 'Pizza', null, false),
  ('Connecticut', 'City Steam Brewery', 'Drinks', 41.768, -72.673, 'Hartford', 'Brewery', null, false),
  ('Connecticut', 'Reins Deli-Restaurant', 'Food', 41.83, -72.483, 'Vernon', 'Delicatessen', null, false),
  ('Connecticut', 'Takumi Sushi Ramen&Lounge', 'Food', 41.276, -72.835, 'Branford', 'Japanese', 'Best sushi', false),
  ('Connecticut', 'Russian Lady', 'Drinks', 41.768, -72.678, 'Hartford', 'Dance club', null, false),
  ('Connecticut', 'Frank Pepe Pizzeria Napoletana', 'Food', 41.303, -72.917, 'New Haven', 'Pizza', null, false);

insert into place (area, name, kind, latitude, longitude, town, cuisine, note, closed) values
  ('Maine', 'Friendship', 'Towns', 43.984, -69.334, null, null, null, false),
  ('Maine', 'Brickyard Hollow', 'Drinks', 43.659, -70.249, 'Portland', 'Brewery', null, false),
  ('Maine', 'Novare Res Bier Cafe', 'Drinks', 43.657, -70.255, 'Portland', 'Beer bar', null, false),
  ('Maine', 'Lincolns', 'Drinks', 43.657, -70.253, 'Portland', 'Speakeasy', null, false),
  ('Maine', 'The Portland Hunt & Alpine Club', 'Drinks', 43.658, -70.254, 'Portland', 'Cocktail bar', null, false),
  ('Maine', 'Bull Feeney’s', 'Drinks', 43.657, -70.253, 'Portland', 'Irish pub', null, true),
  ('Maine', 'LFK', 'Food', 43.653, -70.267, 'Portland', 'Gastropub', null, false),
  ('Maine', 'Urban Farm Fermentory & Gruit Brewing Co.', 'Drinks', 43.669, -70.256, 'Portland', 'Brewery', null, false),
  ('Maine', 'Hot Suppa', 'Food', 43.653, -70.268, 'Portland', 'Breakfast and brunch', null, false),
  ('Maine', 'Dutch’s', 'Food', 43.658, -70.261, 'Portland', 'Breakfast and brunch', null, false),
  ('Maine', 'Top of the East', 'Drinks', 43.655, -70.264, 'Portland', 'Cocktail bar', null, false),
  ('Maine', 'Allagash Brewing Company', 'Drinks', 43.703, -70.318, 'Portland', 'Brewery', null, false),
  ('Maine', 'Shipyard Brewing Company', 'Drinks', 43.661, -70.249, 'Portland', 'Brewery', null, false),
  ('Maine', 'Rising Tide Brewing Company', 'Drinks', 43.665, -70.257, 'Portland', 'Brewery', null, false),
  ('Maine', 'Scales', 'Food', 43.657, -70.25, 'Portland', 'Seafood', null, false),
  ('Maine', 'Isa', 'Food', 43.658, -70.265, 'Portland', 'American', null, false),
  ('Maine', 'David’s Restaurant', 'Food', 43.657, -70.259, 'Portland', 'American', null, false),
  ('Maine', 'Nosh Kitchen Bar', 'Food', 43.655, -70.262, 'Portland', 'Gastropub', null, false),
  ('Maine', 'Vena’s Fizz House', 'Drinks', 43.679, -70.368, 'Westbrook', 'Cocktail bar', null, false),
  ('Maine', 'Duckfat', 'Food', 43.66, -70.25, 'Portland', 'Sandwich shop', null, false),
  ('Maine', 'Cellardoor Winery at The Point', 'Drinks', 43.659, -70.253, 'Portland', 'Winery', null, false),
  ('Maine', 'Tipo Restaurant', 'Food', 43.678, -70.281, 'Portland', 'Italian', null, false),
  ('Maine', 'Liquid Riot Bottling Company', 'Drinks', 43.654, -70.254, 'Portland', 'Brewery', null, false),
  ('Maine', 'Blue Lobster Urban Winery', 'Drinks', 43.669, -70.256, 'Portland', 'Winery', null, false);

insert into place (area, name, kind, latitude, longitude, town, cuisine, note, closed) values
  ('Vermont', 'Killington', 'Towns', 43.678, -72.78, null, null, null, false),
  ('Vermont', 'Sunset Rock', 'Sights', 44.465, -72.682, 'Stowe', null, null, false),
  ('Vermont', 'Stowe Mercantile', 'Shops', 44.465, -72.687, 'Stowe', null, null, false),
  ('Vermont', 'Café on Main', 'Food', 44.465, -72.687, 'Stowe', 'Bakery', null, false),
  ('Vermont', 'Shakedown Street BBQ & Grill', 'Food', 44.476, -72.702, 'Stowe', 'Barbecue', null, false),
  ('Vermont', 'Stowe Cider', 'Drinks', 44.476, -72.702, 'Stowe', null, null, false),
  ('Vermont', 'Piecasso', 'Food', 44.474, -72.715, 'Stowe', 'Pizza', null, false),
  ('Vermont', 'von Trapp Brewery & Bierhall', 'Drinks', 44.471, -72.735, 'Stowe', 'Brewery', null, false),
  ('Vermont', 'Stowe Recreation Path', 'Sights', 44.466, -72.685, 'Stowe', null, null, false),
  ('Vermont', 'Remarkable Things at Stowe Craft', 'Shops', 44.465, -72.688, 'Stowe', null, null, false),
  ('Vermont', 'Lake Champlain Chocolates', 'Food', 44.465, -72.689, 'Stowe', 'Chocolatier', null, false),
  ('Vermont', 'Cliff House Restaurant', 'Food', 44.537, -72.814, 'Stowe', 'American', null, false),
  ('Vermont', 'Idletyme Brewing Company', 'Drinks', 44.474, -72.714, 'Stowe', 'Brewery', null, false),
  ('Vermont', 'Trapp Family Lodge', 'Food', 44.465, -72.745, 'Stowe', 'Austrian', null, false),
  ('Vermont', 'The WhistlePig Pavilion', 'Food', 44.53, -72.78, 'Stowe', null, null, false),
  ('Vermont', 'Grant’s', 'Food', 44.467, -72.689, 'Stowe', null, null, false),
  ('Vermont', 'Whip Bar & Grill', 'Food', 44.465, -72.687, 'Stowe', 'Bar and grill', null, false),
  ('Vermont', 'Green Mountain Inn', 'Stays', 44.465, -72.687, 'Stowe', null, null, false),
  ('Vermont', 'Harrison’s Restaurant', 'Food', 44.466, -72.687, 'Stowe', 'American', null, false),
  ('Vermont', 'Edson Hill', 'Stays', 44.511, -72.735, 'Stowe', null, null, false);

insert into place (area, name, kind, latitude, longitude, town, cuisine, note, closed) values
  ('New Hampshire', 'White Mountains', 'Towns', 44.164, -71.433, null, null, null, false),
  ('New Hampshire', 'Pub 32', 'Food', 44.05, -71.659, 'Lincoln', 'Gastropub', null, false);

insert into place (area, name, kind, latitude, longitude, town, cuisine, note, closed) values
  ('New York City', 'Riverhead', 'Towns', 40.917, -72.662, null, null, null, false),
  ('New York City', 'Piermont', 'Towns', 41.042, -73.918, null, null, null, false),
  ('New York City', 'Rockland Bakery', 'Food', 41.1, -73.999, 'Nanuet', 'Bakery', null, false),
  ('New York City', '4 Charles Prime Rib', 'Food', 40.735, -74.001, null, 'Steakhouse', null, false),
  ('New York City', 'Maggiano’s Little Italy', 'Food', 40.735, -73.616, 'Garden City', 'Italian', null, false),
  ('New York City', 'Zen Ramen & Sushi', 'Food', 40.752, -73.989, null, 'Japanese', null, false),
  ('New York City', 'Oscar Wilde', 'Food', 40.745, -73.99, null, 'American', 'Best cocktails and vibe in the city', false),
  ('New York City', 'John’s of Times Square', 'Food', 40.758, -73.988, null, null, null, false),
  ('New York City', 'Joe’s Shanghai', 'Food', 40.716, -73.997, null, 'Chinese', null, false),
  ('New York City', 'MetLife Stadium', 'Sights', 40.814, -74.074, 'East Rutherford', null, null, false);

insert into place (area, name, kind, latitude, longitude, town, cuisine, note, closed) values
  ('Upstate New York', 'Duff’s Famous Wings', 'Food', 42.971, -78.694, 'Buffalo', 'Chicken', null, false),
  ('Upstate New York', 'Anchor Bar', 'Food', 42.902, -78.868, 'Buffalo', 'Bar and grill', null, false),
  ('Upstate New York', 'Bocce Club Pizza', 'Food', 42.969, -78.814, 'Amherst', 'Pizza', null, false),
  ('Upstate New York', 'Sorge’s Restaurant', 'Food', 42.144, -77.057, 'Corning', 'Burger', null, false),
  ('Upstate New York', 'The Farmhouse at Emmons', 'Food', 42.463, -75.012, 'Oneonta', 'American', 'Coming from Ithaca', false),
  ('Upstate New York', 'Rossi Rosticceria Deli', 'Food', 41.704, -73.936, 'Poughkeepsie', null, null, false),
  ('Upstate New York', 'The Del Monte Lodge Renaissance Rochester Hotel & Spa', 'Stays', 43.093, -77.515, 'Pittsford', null, 'Fancy hotel', false),
  ('Upstate New York', 'Village Bakery & Cafe', 'Food', 43.09, -77.515, 'Pittsford', 'Bakery', 'Best breakfast', false),
  ('Upstate New York', 'Black & Blue Steak and Crab', 'Food', 43.101, -77.54, 'Rochester', 'Steakhouse', 'Steak', false),
  ('Upstate New York', 'New York Beer Project', 'Drinks', 43.025, -77.437, 'Victor', 'Brewery', null, false),
  ('Upstate New York', 'Dinosaur Bar-B-Que', 'Food', 43.153, -77.608, 'Rochester', 'Barbecue', null, false),
  ('Upstate New York', 'Full Belly Deli', 'Food', 43.084, -77.6, 'Henrietta', null, null, false),
  ('Upstate New York', 'Joey’s Pasta House', 'Food', 43.129, -77.479, 'Penfield', 'Italian', null, false),
  ('Upstate New York', 'Naan-Tastic', 'Food', 43.086, -77.624, 'Rochester', 'Indian', null, false),
  ('Upstate New York', 'The King and I', 'Food', 43.091, -77.611, 'Henrietta', 'Thai', null, false),
  ('Upstate New York', 'Fox’s', 'Food', 43.097, -77.579, 'Rochester', 'Delicatessen', null, false),
  ('Upstate New York', 'Genesee Brew House', 'Drinks', 43.164, -77.615, 'Rochester', 'Brewery', null, false),
  ('Upstate New York', 'The Owl House', 'Food', 43.15, -77.601, 'Rochester', 'American', null, false),
  ('Upstate New York', 'Savoia Pastry Shoppe', 'Food', 43.176, -77.561, 'Rochester', 'Bakery', null, false),
  ('Upstate New York', 'Twin Elder Brewery', 'Drinks', 42.974, -77.409, 'Victor', null, null, false);

insert into place (area, name, kind, latitude, longitude, town, cuisine, note, closed) values
  ('New Jersey', 'Jersey Shore', 'Towns', 39.965, -74.312, null, null, null, false);

insert into place (area, name, kind, latitude, longitude, town, cuisine, note, closed) values
  ('Philadelphia', 'Barclay Prime', 'Food', 39.948, -75.171, null, 'Steakhouse', 'Get the $100 cheesesteak', false),
  ('Philadelphia', 'Donkey’s Place', 'Food', 39.932, -75.102, 'Camden', 'American', null, false),
  ('Philadelphia', 'Osteria', 'Food', 39.965, -75.161, null, 'Italian', null, false),
  ('Philadelphia', 'Moshulu', 'Food', 39.943, -75.141, null, 'Seafood', null, false),
  ('Philadelphia', 'Zahav', 'Food', 39.946, -75.145, null, 'Israeli', null, false),
  ('Philadelphia', 'Louie Louie', 'Food', 39.953, -75.196, null, 'French', null, false),
  ('Philadelphia', 'Kalaya Thai Kitchen', 'Food', 39.976, -75.133, null, 'Thai', null, false),
  ('Philadelphia', 'Curly’s Comfort Foods', 'Food', 40.166, -74.875, 'Levittown', 'Comfort food', null, false),
  ('Philadelphia', 'Bellini', 'Food', 39.949, -75.168, null, 'Italian', null, false),
  ('Philadelphia', 'Reading Terminal Market', 'Food', 39.953, -75.159, null, 'Farmers market', null, false);

insert into place (area, name, kind, latitude, longitude, town, cuisine, note, closed) values
  ('Outer Banks', 'Beachcombers Tiki Hut', 'Drinks', 35.999, -75.648, 'Kill Devil Hills', 'Tiki bar', 'Beachside tiki bar for drinks', false),
  ('Outer Banks', 'Nags Head Pizza Company', 'Food', 35.955, -75.623, 'Nags Head', 'Pizza', null, false),
  ('Outer Banks', 'Outer Banks Brewing Station', 'Drinks', 36.01, -75.659, 'Kill Devil Hills', 'Brewery', null, false),
  ('Outer Banks', 'Mulligan’s Grille in Historic Cottage Row', 'Food', 35.956, -75.625, 'Nags Head', 'Seafood', null, false),
  ('Outer Banks', 'Proof Bakery', 'Food', 36.011, -75.66, 'Kill Devil Hills', 'Bakery', null, false),
  ('Outer Banks', 'Biscuits N’ Porn', 'Food', 35.992, -75.648, 'Nags Head', null, null, false),
  ('Outer Banks', 'Blue Moon Beach Grill', 'Food', 35.948, -75.62, 'Nags Head', 'Seafood', null, false);

insert into place (area, name, kind, latitude, longitude, town, cuisine, note, closed) values
  ('Raleigh', 'Crank Arm Brewing Company', 'Drinks', 35.776, -78.644, null, 'Brewery', null, false),
  ('Raleigh', 'Johnson Street Yacht Club', 'Drinks', 35.788, -78.65, null, 'Dive bar', 'Sleepy but awesome', false),
  ('Raleigh', 'Dram & Draught', 'Drinks', 35.78, -78.648, null, 'Cocktail bar', null, false),
  ('Raleigh', 'Watts & Ward', 'Drinks', 35.778, -78.637, null, 'Cocktail bar', null, false),
  ('Raleigh', 'Whiskey Kitchen', 'Food', 35.777, -78.642, null, 'Southern', null, false),
  ('Raleigh', 'Raleigh Beer Garden', 'Drinks', 35.788, -78.647, null, 'Beer garden', 'World Record for most beers', false),
  ('Raleigh', 'Dorothea Dix Park', 'Sights', 35.77, -78.654, null, null, null, false),
  ('Raleigh', 'The Willard Rooftop Lounge', 'Drinks', 35.781, -78.648, null, 'Cocktail bar', null, false),
  ('Raleigh', 'Drive Shack', 'Sights', 35.802, -78.739, null, null, null, false),
  ('Raleigh', 'The Avenue Raleigh', 'Drinks', 35.781, -78.648, null, 'Bar', null, false),
  ('Raleigh', 'Boxcar Bar + Arcade', 'Sights', 35.776, -78.645, null, null, null, false),
  ('Raleigh', 'Oak Steakhouse', 'Food', 35.778, -78.646, null, 'Steakhouse', null, false),
  ('Raleigh', 'Morgan Street Food Hall', 'Food', 35.78, -78.646, null, null, null, false),
  ('Raleigh', 'AC Hotel by Marriott Raleigh Downtown', 'Stays', 35.781, -78.648, null, null, null, false);

insert into place (area, name, kind, latitude, longitude, town, cuisine, note, closed) values
  ('Asheville', 'Burial Beer Co.', 'Drinks', 35.588, -82.554, null, 'Brewery', null, false),
  ('Asheville', 'Catawba Brewing Company South Slope Asheville', 'Drinks', 35.589, -82.554, null, 'Brewery', null, false),
  ('Asheville', 'Green Man Brewery', 'Drinks', 35.589, -82.553, null, 'Brewery', null, false),
  ('Asheville', 'The Omni Grove Park Inn', 'Stays', 35.621, -82.542, null, null, null, false),
  ('Asheville', 'Bhramari Brewing Company', 'Drinks', 35.591, -82.552, null, 'Brewery', null, false),
  ('Asheville', 'Sierra Nevada Brewing Co.', 'Drinks', 35.431, -82.554, 'Mills River', 'Brewery', null, false),
  ('Asheville', 'Wicked Weed Brewing Pub', 'Drinks', 35.592, -82.551, null, 'Brewery', null, false),
  ('Asheville', 'Carver’s Maggie Valley Restaurant', 'Food', 35.512, -83.076, null, null, null, false);

insert into place (area, name, kind, latitude, longitude, town, cuisine, note, closed) values
  ('Virginia', 'Hollywood’s Restaurant & Bakery', 'Food', 37.351, -79.944, 'Roanoke', 'American', null, false);

insert into place (area, name, kind, latitude, longitude, town, cuisine, note, closed) values
  ('Myrtle Beach', 'Sands Ocean Club Resort', 'Stays', 33.76, -78.789, null, null, null, false),
  ('Myrtle Beach', 'Pawleys Island Tavern', 'Food', 33.441, -79.127, 'Pawleys Island', 'Seafood', 'The pit', false),
  ('Myrtle Beach', 'Rustic Table', 'Food', 33.441, -79.126, 'Pawleys Island', 'Southern', null, false),
  ('Myrtle Beach', 'Surfside Charlies', 'Drinks', 33.607, -78.988, 'Surfside Beach', 'Sports bar', null, false),
  ('Myrtle Beach', 'Dagwood’s Deli & Sports Bar', 'Drinks', 33.618, -78.976, 'Surfside Beach', 'Sports bar', null, false),
  ('Myrtle Beach', 'Borgata of Surfside', 'Food', 33.611, -78.981, 'Surfside Beach', 'American', null, false),
  ('Myrtle Beach', 'Sara J’s Seafood Restaurant', 'Food', 33.58, -79.004, 'Murrells Inlet', 'Seafood', null, false),
  ('Myrtle Beach', 'The Pier at Garden City', 'Sights', 33.577, -78.999, 'Murrells Inlet', null, null, false),
  ('Myrtle Beach', 'River City Cafe', 'Food', 33.605, -78.972, 'Surfside Beach', 'Burger', null, false),
  ('Myrtle Beach', 'Pizza Hyena', 'Food', 33.605, -78.973, 'Surfside Beach', 'Pizza', null, false),
  ('Myrtle Beach', 'Benjamin’s Bakery & Cafe', 'Food', 33.611, -78.981, 'Surfside Beach', 'Bakery', null, false),
  ('Myrtle Beach', 'J Peters Grill & Bar - Murrells Inlet', 'Food', 33.558, -79.032, 'Murrells Inlet', 'American', null, false),
  ('Myrtle Beach', 'The Murrells Inlet Marsh Walk', 'Sights', 33.556, -79.03, 'Murrells Inlet', null, null, false),
  ('Myrtle Beach', 'Conch Cafe', 'Food', 33.591, -78.986, 'Murrells Inlet', 'Seafood', null, false),
  ('Myrtle Beach', 'Surf Diner', 'Food', 33.605, -78.972, 'Surfside Beach', 'Diner', null, false),
  ('Myrtle Beach', 'Pier 14 Restaurant & Lounge', 'Food', 33.695, -78.875, null, null, null, false),
  ('Myrtle Beach', 'Tin Roof', 'Food', 33.696, -78.875, null, 'Bar and grill', null, false),
  ('Myrtle Beach', 'RipTydz Oceanfront Grille & Rooftop Bar', 'Food', 33.695, -78.876, null, 'Seafood', null, false),
  ('Myrtle Beach', 'Costa Coastal Kitchen & Bar', 'Food', 33.547, -79.046, 'Murrells Inlet', 'Italian', null, false),
  ('Myrtle Beach', 'Crave Italian Oven & Bar', 'Food', 33.746, -78.821, null, 'Italian', null, false),
  ('Myrtle Beach', 'Frank’s & Frank’s Outback', 'Food', 33.438, -79.128, 'Pawleys Island', 'Steakhouse', null, false),
  ('Myrtle Beach', 'Bennett’s Calabash Seafood Buffet No. 1', 'Food', 33.819, -78.692, 'North Myrtle Beach', 'Seafood', null, false);

insert into place (area, name, kind, latitude, longitude, town, cuisine, note, closed) values
  ('South Carolina', 'King Street', 'Sights', 32.793, -79.941, null, null, null, false),
  ('South Carolina', 'Hardeeville Chicken Lickn', 'Food', 32.27, -81.081, 'Hardeeville', null, null, false);

insert into place (area, name, kind, latitude, longitude, town, cuisine, note, closed) values
  ('Atlanta', 'Aria', 'Food', 33.839, -84.372, null, 'American', null, false),
  ('Atlanta', 'New Realm Brewing Co.', 'Drinks', 33.769, -84.362, null, null, 'Awesome brewery!', false),
  ('Atlanta', 'TWO urban licks', 'Food', 33.768, -84.361, null, 'American', 'Open flame awesome restaurant', false),
  ('Atlanta', 'The Optimist', 'Food', 33.78, -84.41, null, 'Seafood', null, false),
  ('Atlanta', 'Hal’s "The Steakhouse"', 'Food', 33.855, -84.382, null, 'Steakhouse', null, false),
  ('Atlanta', 'Barcelona Wine Bar', 'Food', 33.763, -84.359, null, 'Tapas bar', null, false),
  ('Atlanta', 'Gunshow', 'Food', 33.741, -84.358, null, 'American', null, false),
  ('Atlanta', 'MF Sushi', 'Food', 33.762, -84.359, null, 'Sushi', null, false),
  ('Atlanta', 'Meehan’s Public House Downtown', 'Drinks', 33.759, -84.388, null, 'Irish pub', null, false),
  ('Atlanta', 'Ponce City Market', 'Sights', 33.772, -84.366, null, null, null, false),
  ('Atlanta', 'The Vortex Bar & Grill', 'Food', 33.779, -84.384, null, 'Bar and grill', null, false),
  ('Atlanta', 'Sweet Hut Bakery & Cafe', 'Food', 33.78, -84.384, null, 'Bakery', null, false),
  ('Atlanta', 'Cypress Street Pint & Plate', 'Food', 33.777, -84.386, null, 'Gastropub', null, false),
  ('Atlanta', 'The Varsity', 'Food', 33.772, -84.389, null, 'Fast food', null, false),
  ('Atlanta', 'Laughing Skull Lounge', 'Sights', 33.779, -84.384, null, null, null, false),
  ('Atlanta', 'Sweet Georgia’s Juke Joint', 'Food', 33.759, -84.388, null, 'Southern', null, false),
  ('Atlanta', 'Daddy D’z BBQ Joynt', 'Food', 33.747, -84.379, null, 'Barbecue', null, false),
  ('Atlanta', 'Edgewood', 'Sights', 33.755, -84.341, null, null, null, false),
  ('Atlanta', 'Buckhead', 'Sights', 33.839, -84.38, null, null, null, false),
  ('Atlanta', 'Marcel', 'Food', 33.786, -84.413, null, 'Steakhouse', null, false);

insert into place (area, name, kind, latitude, longitude, town, cuisine, note, closed) values
  ('Florida', 'Miami', 'Towns', 25.762, -80.192, null, null, null, false),
  ('Florida', 'Gainesville', 'Towns', 29.652, -82.325, null, null, null, false),
  ('Florida', 'Freddie Patrick Park Boat Ramp, Port Canaveral', 'Sights', 28.408, -80.595, 'Cape Canaveral', null, 'Spacex launches', false),
  ('Florida', 'KPOT Korean BBQ & Hot Pot', 'Food', 28.482, -81.458, 'Orlando', 'Chinese', null, false),
  ('Florida', 'JW Marriott Orlando Bonnet Creek Resort & Spa', 'Stays', 28.359, -81.527, 'Orlando', null, null, false),
  ('Florida', 'Eddie V’s Prime Seafood', 'Food', 28.449, -81.484, 'Orlando', 'Steakhouse', null, false),
  ('Florida', 'Old’s Havana Cuban Bar & Cocina', 'Food', 25.766, -80.219, 'Miami', 'Cuban', null, false);

insert into place (area, name, kind, latitude, longitude, town, cuisine, note, closed) values
  ('Key West', 'Edward B. Knight Pier', 'Sights', 24.546, -81.784, null, null, null, false),
  ('Key West', 'USCGC Ingham Maritime Museum', 'Sights', 24.552, -81.808, null, null, null, false),
  ('Key West', 'Truman Waterfront Park', 'Sights', 24.552, -81.807, null, null, null, false),
  ('Key West', 'Simonton Beach', 'Sights', 24.562, -81.806, null, null, null, false),
  ('Key West', 'Ana’s Café Cubano', 'Food', 24.56, -81.804, null, 'Cuban', null, false),
  ('Key West', 'Willie T’s', 'Food', 24.555, -81.802, null, 'Bar and grill', null, false),
  ('Key West', 'Keys Fisheries', 'Food', 24.714, -81.093, 'Marathon', 'Seafood', null, false),
  ('Key West', 'No Name Pub', 'Drinks', 24.698, -81.351, 'Big Pine Key', 'Pizza', null, false),
  ('Key West', 'Lola’s Bistro Key West', 'Food', 24.554, -81.799, null, 'Italian', null, false),
  ('Key West', 'Santiago’s Bodega', 'Food', 24.551, -81.804, null, 'Tapas bar', null, false),
  ('Key West', 'Truman Little White House', 'Sights', 24.556, -81.807, null, null, null, false),
  ('Key West', 'The Key West Butterfly and Nature Conservatory', 'Sights', 24.547, -81.797, null, null, null, false),
  ('Key West', 'Fort Zachary Taylor Beach area', 'Sights', 24.545, -81.81, null, null, null, false),
  ('Key West', 'Moondog Cafe', 'Food', 24.552, -81.801, null, null, 'Breakfast', false),
  ('Key West', 'Green Parrot Bar', 'Drinks', 24.554, -81.803, null, 'Dive bar', null, false),
  ('Key West', 'Mr. Z’s', 'Food', 24.555, -81.802, null, 'Sandwich shop', 'Late night pie', false),
  ('Key West', 'Smathers Beach', 'Sights', 24.552, -81.769, null, null, 'Busy, fun beach for day drinks', false),
  ('Key West', 'Alonzo’s Oyster Bar', 'Food', 24.562, -81.803, null, 'Seafood', null, false),
  ('Key West', 'Key West International Airport', 'Travel', 24.554, -81.755, null, null, null, false),
  ('Key West', 'Rick’s Bar', 'Drinks', 24.559, -81.805, null, 'Bar', null, false),
  ('Key West', 'Sloppy Joe’s Bar', 'Drinks', 24.559, -81.805, null, 'Bar', null, false),
  ('Key West', 'Prime Steakhouse', 'Food', 24.561, -81.799, null, 'Steakhouse', 'Steak dinner night', false),
  ('Key West', 'Latitudes', 'Food', 24.563, -81.814, null, null, 'Dinner option', false),
  ('Key West', 'Hog’s Breath Saloon', 'Food', 24.559, -81.806, null, 'Bar and grill', 'Key Lime Shooters', false),
  ('Key West', 'Sunset Celebration at Mallory Square', 'Sights', 24.56, -81.808, null, null, 'Sunset street performers', false),
  ('Key West', 'Irish Kevin’s', 'Drinks', 24.559, -81.805, null, 'Irish pub', null, false),
  ('Key West', 'Smallest Bar', 'Drinks', 24.559, -81.806, null, 'Bar', null, false),
  ('Key West', 'Southernmost Point of the Continental U.S.A.', 'Sights', 24.547, -81.798, null, null, null, false),
  ('Key West', 'Blue Heaven', 'Food', 24.552, -81.803, null, 'Caribbean', null, false);

insert into place (area, name, kind, latitude, longitude, town, cuisine, note, closed) values
  ('Nashville', 'Hattie B’s Hot Chicken - Nashville - Midtown', 'Food', 36.151, -86.797, null, 'Southern', null, false),
  ('Nashville', 'Nashville Underground', 'Food', 36.162, -86.775, null, 'Southern', null, false),
  ('Nashville', 'Fifth + Broadway', 'Shops', 36.161, -86.78, null, null, 'Food hall pretty sweet', false),
  ('Nashville', 'The 404 Kitchen', 'Food', 36.152, -86.785, null, null, null, false),
  ('Nashville', 'The Mockingbird', 'Food', 36.158, -86.788, null, 'Diner', null, false),
  ('Nashville', 'The Southern Steak & Oyster', 'Food', 36.16, -86.775, null, 'Steakhouse', null, false),
  ('Nashville', 'The Twelve Thirty Club', 'Drinks', 36.16, -86.779, null, 'Cocktail bar', null, false),
  ('Nashville', 'Hattie B’s Hot Chicken - Nashville - Lower Broadway', 'Food', 36.16, -86.779, null, 'Chicken', null, false),
  ('Nashville', 'Kid Rock’s Big Ass Honky Tonk Rock N’ Roll Steakhouse', 'Food', 36.161, -86.776, null, 'Steakhouse', 'Live music is good', false),
  ('Nashville', 'Jason Aldean’s Kitchen + Rooftop Bar', 'Food', 36.161, -86.776, null, 'Bar and grill', 'Rooftop bar', false),
  ('Nashville', 'Oak Steakhouse', 'Food', 36.156, -86.78, null, 'Steakhouse', 'Expensive but good', false),
  ('Nashville', 'Tootsies Orchid Lounge', 'Drinks', 36.161, -86.778, null, 'Bar', 'Good live music', false),
  ('Nashville', 'AC Hotel by Marriott Nashville Downtown', 'Stays', 36.156, -86.775, null, null, null, false),
  ('Nashville', 'Martin’s Bar-B-Que Joint', 'Food', 36.157, -86.774, null, 'Barbecue', 'Best BBQ nearby', false),
  ('Nashville', 'Bourbon Street Blues and Boogie Bar', 'Drinks', 36.164, -86.779, null, null, 'Best live music, book in advance', false),
  ('Nashville', 'Dierks Bentley’s Whiskey Row - Nashville', 'Drinks', 36.161, -86.777, null, 'Bar', 'Rooftop bar is best', false);

insert into place (area, name, kind, latitude, longitude, town, cuisine, note, closed) values
  ('New Orleans', 'Tipitina’s', 'Sights', 29.917, -90.101, null, null, null, false),
  ('New Orleans', 'Pat O’Brien’s', 'Food', 29.958, -90.065, null, 'Cajun and Creole', null, false),
  ('New Orleans', 'Tropical Isle', 'Drinks', 29.959, -90.065, null, 'Cocktail bar', null, false),
  ('New Orleans', 'Lafitte’s Blacksmith Shop Bar', 'Drinks', 29.961, -90.064, null, 'Bar', null, false),
  ('New Orleans', 'Port of Call', 'Food', 29.964, -90.062, null, 'Steakhouse', null, false),
  ('New Orleans', 'Molly’s at the Market', 'Drinks', 29.96, -90.06, null, 'Dive bar', null, false),
  ('New Orleans', 'Cafe Du Monde French Market', 'Food', 29.958, -90.062, null, 'Coffee shop', null, false),
  ('New Orleans', 'Muriel’s Jackson Square', 'Food', 29.958, -90.063, null, 'Cajun and Creole', null, false),
  ('New Orleans', 'K-Paul’s Louisiana Kitchen', 'Food', 29.955, -90.066, null, 'Cajun and Creole', null, true),
  ('New Orleans', 'Restaurant Rebirth', 'Food', 29.944, -90.065, null, 'Cajun and Creole', null, false),
  ('New Orleans', 'Mike Anderson’s Seafood', 'Food', 29.945, -90.062, null, 'Seafood', null, false),
  ('New Orleans', 'Mosca’s', 'Food', 29.911, -90.229, 'Westwego', 'Italian', null, false),
  ('New Orleans', 'Mike Serio’s Po-Boys & Deli', 'Food', 29.953, -90.07, null, 'Sandwich shop', null, false),
  ('New Orleans', 'Coop’s Place', 'Food', 29.96, -90.06, null, 'Cajun and Creole', null, false),
  ('New Orleans', 'Cafe Maspero', 'Food', 29.956, -90.064, null, 'Cajun and Creole', null, false),
  ('New Orleans', 'Mother’s Restaurant', 'Food', 29.949, -90.067, null, 'Cajun and Creole', null, false);

insert into place (area, name, kind, latitude, longitude, town, cuisine, note, closed) values
  ('Austin', 'Zilker Brewing Company and Taproom', 'Drinks', 30.262, -97.725, null, 'Brewery', null, false),
  ('Austin', 'Suerte', 'Food', 30.262, -97.723, null, 'Mexican', null, false),
  ('Austin', 'Las Trancas Taco Stand', 'Food', 30.26, -97.732, null, 'Taco', null, false),
  ('Austin', 'Hotel San José', 'Stays', 30.251, -97.75, null, null, null, false),
  ('Austin', 'Terry Black’s Barbecue', 'Food', 30.26, -97.755, null, 'Barbecue', null, false),
  ('Austin', 'Barton Springs Municipal Pool', 'Sights', 30.264, -97.771, null, null, null, false),
  ('Austin', 'The Driskill Bar', 'Drinks', 30.269, -97.742, null, null, null, false),
  ('Austin', 'Cheers Shot Bar', 'Drinks', 30.267, -97.739, null, 'Cocktail bar', null, false),
  ('Austin', 'The Oasis On Lake Travis', 'Food', 30.406, -97.874, null, 'Tex-Mex', null, false),
  ('Austin', 'Uchi', 'Food', 30.258, -97.76, null, 'Sushi', null, false),
  ('Austin', 'Banger’s Sausage House & Beer Garden', 'Drinks', 30.259, -97.739, null, 'Beer garden', null, false),
  ('Austin', 'Austin Motel', 'Stays', 30.252, -97.749, null, null, null, false);

insert into place (area, name, kind, latitude, longitude, town, cuisine, note, closed) values
  ('Dallas', 'Perry’s Steakhouse & Grille', 'Food', 32.79, -96.801, null, 'Steakhouse', null, false),
  ('Dallas', 'Rattlesnake Bar', 'Drinks', 32.792, -96.804, null, 'Bar', null, false),
  ('Dallas', 'Warwick Melrose - Dallas', 'Stays', 32.809, -96.809, null, null, null, false),
  ('Dallas', 'The Tipsy Alchemist', 'Drinks', 32.794, -96.806, null, 'Cocktail bar', null, false),
  ('Dallas', 'LARK on the Park', 'Food', 32.79, -96.802, null, null, null, true),
  ('Dallas', 'The Joule', 'Stays', 32.781, -96.799, null, null, null, false),
  ('Dallas', 'Midnight Rambler', 'Drinks', 32.781, -96.798, null, 'Cocktail bar', null, false),
  ('Dallas', 'Rex’s Seafood and Market', 'Food', 32.778, -96.79, null, 'Seafood market', null, false),
  ('Dallas', 'Hard Eight BBQ', 'Food', 32.954, -97.01, 'Coppell', 'Barbecue', null, false),
  ('Dallas', 'SpringHill Suites by Marriott Dallas Downtown/West End', 'Stays', 32.783, -96.807, null, null, null, false),
  ('Dallas', 'Hyatt House Dallas/Uptown', 'Stays', 32.795, -96.81, null, null, null, false),
  ('Dallas', 'Dallas Marriott Las Colinas', 'Stays', 32.872, -96.942, 'Irving', null, null, false),
  ('Dallas', 'STIRR', 'Drinks', 32.784, -96.783, null, 'Cocktail bar', null, false),
  ('Dallas', 'Happiest Hour', 'Drinks', 32.791, -96.807, null, 'Sports bar', null, false),
  ('Dallas', 'Katy Trail Ice House', 'Drinks', 32.801, -96.807, null, 'Beer garden', null, false),
  ('Dallas', 'Trophy Room', 'Drinks', 32.798, -96.801, null, null, null, false),
  ('Dallas', 'Lockhart Smokehouse BBQ', 'Food', 32.749, -96.829, null, 'Barbecue', null, false),
  ('Dallas', 'Pecan Lodge', 'Food', 32.784, -96.784, null, 'Barbecue', null, false);

insert into place (area, name, kind, latitude, longitude, town, cuisine, note, closed) values
  ('Chicago', 'Midōsuji', 'Food', 41.882, -87.625, null, 'Sushi', 'Great Sushi', false),
  ('Chicago', 'The Aviary', 'Drinks', 41.887, -87.652, null, 'Cocktail bar', 'BEST cocktails', false),
  ('Chicago', 'El Che Steakhouse & Bar', 'Food', 41.883, -87.649, null, 'Steakhouse', 'Wood fired Argentina steaks', false),
  ('Chicago', 'Momotaro', 'Food', 41.886, -87.648, null, 'Japanese', null, false),
  ('Chicago', 'Mr. Beef', 'Food', 41.894, -87.637, null, 'Sandwich shop', null, false),
  ('Chicago', 'Al’s #1 Italian Beef', 'Food', 41.892, -87.634, null, 'Fast food', null, false),
  ('Chicago', 'Brando’s Speakeasy', 'Drinks', 41.877, -87.629, null, 'Cocktail bar', null, false),
  ('Chicago', 'SUSHI DOKKU Japanese Restaurant', 'Food', 41.884, -87.648, null, 'Sushi', null, false),
  ('Chicago', 'Tanuki Sushi & Grill', 'Food', 41.937, -87.654, null, 'Sushi', null, false),
  ('Chicago', 'Headquarters Beercade', 'Sights', 41.897, -87.635, null, null, null, false),
  ('Chicago', 'Watershed Bar', 'Drinks', 41.893, -87.628, null, 'Cocktail bar', null, false),
  ('Chicago', 'Blind Barber', 'Drinks', 41.887, -87.652, null, 'Barber', 'Speakeasy', false),
  ('Chicago', 'Duke Of Perth', 'Drinks', 41.934, -87.644, null, 'Pub', null, false),
  ('Chicago', 'Cafe Ba-Ba-Reeba!', 'Food', 41.919, -87.649, null, 'Tapas bar', null, false),
  ('Chicago', 'Giordano’s', 'Food', 41.865, -87.625, null, 'Pizza', null, false),
  ('Chicago', 'South Loop - Lou Malnati’s Pizzeria', 'Food', 41.872, -87.627, null, 'Pizza', null, false),
  ('Chicago', 'The Green Door Tavern', 'Drinks', 41.895, -87.637, null, 'Cocktail bar', null, false),
  ('Chicago', 'Barrio', 'Food', 41.889, -87.631, null, 'Mexican', null, false),
  ('Chicago', 'Tanta Chicago', 'Food', 41.892, -87.632, null, 'Vegetarian', null, false),
  ('Chicago', 'Cerise Rooftop', 'Drinks', 41.886, -87.626, null, 'Bar', null, false),
  ('Chicago', 'LH Rooftop', 'Drinks', 41.888, -87.625, null, 'Cocktail bar', null, false),
  ('Chicago', 'The Signature Room at the 95th', 'Food', 41.899, -87.623, null, 'American', null, true),
  ('Chicago', 'The Blackstone, Autograph Collection', 'Stays', 41.873, -87.624, null, null, null, false),
  ('Chicago', 'Three Dots and a Dash', 'Drinks', 41.89, -87.631, null, 'Tiki bar', null, false),
  ('Chicago', 'The Franklin Room', 'Food', 41.894, -87.635, null, 'American', null, false),
  ('Chicago', 'Prime & Provisions', 'Food', 41.887, -87.633, null, 'Steakhouse', null, false),
  ('Chicago', 'Gilt Bar', 'Drinks', 41.889, -87.635, null, null, null, false),
  ('Chicago', 'Hyatt Centric The Loop Chicago', 'Stays', 41.881, -87.631, null, null, null, false),
  ('Chicago', 'Gibsons Bar & Steakhouse', 'Food', 41.901, -87.628, null, 'Steakhouse', null, false),
  ('Chicago', 'Duck Duck Goat', 'Food', 41.887, -87.65, null, 'Chinese', null, false),
  ('Chicago', 'The Green Mill', 'Drinks', 41.969, -87.66, null, 'Cocktail bar', null, false),
  ('Chicago', 'Buddy Guy’s Legends', 'Sights', 41.873, -87.626, null, null, null, false),
  ('Chicago', 'The Second City', 'Sights', 41.911, -87.635, null, null, null, false),
  ('Chicago', 'The Publican', 'Food', 41.887, -87.649, null, 'American', null, false),
  ('Chicago', 'Girl & The Goat', 'Food', 41.884, -87.648, null, 'American', null, false),
  ('Chicago', 'Frontera Grill', 'Food', 41.891, -87.631, null, 'Mexican', null, false);

insert into place (area, name, kind, latitude, longitude, town, cuisine, note, closed) values
  ('Cincinnati', 'Eckerlin’s Meats', 'Food', 39.116, -84.519, null, 'Butcher shop', 'Get the goetta sandwich for breakfast', false),
  ('Cincinnati', 'Findlay Market', 'Food', 39.115, -84.519, null, 'Farmers market', null, false),
  ('Cincinnati', 'Eli’s BBQ - Findlay', 'Food', 39.115, -84.52, null, 'Barbecue', 'BBQ', false),
  ('Cincinnati', 'Zundo Ramen and Donburi', 'Food', 39.108, -84.519, null, 'Japanese', null, false),
  ('Cincinnati', 'Queen City Radio', 'Drinks', 39.108, -84.519, null, 'Bar', null, false),
  ('Cincinnati', 'Kanji OTR', 'Food', 39.115, -84.52, null, 'Korean', 'Good Korean', false),
  ('Cincinnati', 'The Pickled Pig', 'Food', 39.126, -84.496, null, 'Delicatessen', 'Homemade smoked meats', false),
  ('Cincinnati', 'Losanti', 'Food', 39.11, -84.517, null, 'Steakhouse', 'Steak', false),
  ('Cincinnati', 'Nicola’s', 'Food', 39.112, -84.511, null, 'Italian', 'Good Italian good steak', false),
  ('Cincinnati', 'Roji', 'Food', 39.106, -84.513, null, 'Japanese', null, false),
  ('Cincinnati', 'Madonna’s Bar & Grill', 'Food', 39.104, -84.513, null, 'Bar and grill', null, false),
  ('Cincinnati', 'TQL Stadium', 'Sights', 39.111, -84.522, null, null, null, false),
  ('Cincinnati', 'Great American Ball Park', 'Sights', 39.097, -84.507, null, null, null, false),
  ('Cincinnati', 'American Queen Paddle Wheel', 'Sights', 39.097, -84.505, null, null, null, false),
  ('Cincinnati', 'Eden Park Overlook', 'Sights', 39.117, -84.487, null, null, null, false),
  ('Cincinnati', 'Mirror Lake', 'Sights', 39.113, -84.494, null, null, null, false),
  ('Cincinnati', 'Cincinnati Art Museum', 'Sights', 39.114, -84.497, null, null, null, false),
  ('Cincinnati', 'The Lübecker', 'Food', 39.108, -84.519, null, 'Food truck stand', null, false),
  ('Cincinnati', 'Sotto', 'Food', 39.103, -84.511, null, 'Italian', null, false),
  ('Cincinnati', 'Jeff Ruby’s Steakhouse', 'Food', 39.102, -84.513, null, 'Steakhouse', null, false),
  ('Cincinnati', 'Moerlein Lager House', 'Food', 39.096, -84.509, null, null, null, false),
  ('Cincinnati', 'Pins Mechanical Co.', 'Sights', 39.109, -84.511, null, null, null, false),
  ('Cincinnati', 'The Eagle OTR', 'Food', 39.111, -84.515, null, 'Comfort food', null, false),
  ('Cincinnati', 'Primavista', 'Food', 39.106, -84.556, null, 'Italian', null, false),
  ('Cincinnati', 'Rhinegeist Brewery', 'Drinks', 39.117, -84.52, null, 'Brewery', null, false),
  ('Cincinnati', 'Montgomery Inn', 'Food', 39.227, -84.354, 'Montgomery', 'Barbecue', null, false),
  ('Cincinnati', 'Montgomery Inn The Boathouse', 'Food', 39.104, -84.495, null, 'Barbecue', null, false),
  ('Cincinnati', 'Deeper Roots Coffee', 'Food', 39.099, -84.519, null, 'Coffee shop', 'Coffee', false),
  ('Cincinnati', 'Incline Public House', 'Food', 39.105, -84.557, null, 'Gastropub', null, false);

insert into place (area, name, kind, latitude, longitude, town, cuisine, note, closed) values
  ('Indianapolis', 'JW Marriott Indianapolis', 'Stays', 39.766, -86.168, null, null, null, false),
  ('Indianapolis', 'St. Elmo Steak House', 'Food', 39.765, -86.16, null, 'Steakhouse', null, false);

insert into place (area, name, kind, latitude, longitude, town, cuisine, note, closed) values
  ('Detroit', 'The Monarch Club', 'Drinks', 42.335, -83.049, null, 'Cocktail bar', null, false),
  ('Detroit', 'Vicente’s Cuban Cuisine', 'Food', 42.334, -83.047, null, 'Cuban', null, false),
  ('Detroit', 'Candy Bar', 'Drinks', 42.336, -83.049, null, 'Cocktail bar', null, false),
  ('Detroit', 'The Brakeman', 'Food', 42.335, -83.049, null, 'Gastropub', null, false),
  ('Detroit', 'Prime + Proper', 'Food', 42.332, -83.049, null, 'Steakhouse', null, false),
  ('Detroit', 'Olin Bar & Kitchen', 'Food', 42.335, -83.048, null, 'Bar and grill', null, false),
  ('Detroit', 'Joe Muer Seafood', 'Food', 42.328, -83.04, null, 'Seafood', null, false),
  ('Detroit', 'London Chop House', 'Food', 42.329, -83.048, null, 'Steakhouse', null, false),
  ('Detroit', 'Ford Field', 'Sights', 42.34, -83.046, null, null, null, false),
  ('Detroit', 'Detroit Foundation Hotel', 'Stays', 42.328, -83.048, null, null, null, false),
  ('Detroit', 'Westin Book Cadillac Hotel', 'Stays', 42.332, -83.05, null, null, null, false),
  ('Detroit', 'Hollywood Casino at Greektown', 'Sights', 42.337, -83.039, null, null, null, false),
  ('Detroit', 'Chartreuse Kitchen & Cocktails', 'Food', 42.36, -83.066, null, 'Tapas bar', null, false),
  ('Detroit', 'Xochimilco Restaurant', 'Food', 42.323, -83.085, null, 'Mexican', null, false),
  ('Detroit', 'Green Dot Stables', 'Food', 42.322, -83.072, null, 'American', null, false),
  ('Detroit', 'Checker Bar Detroit', 'Food', 42.331, -83.044, null, 'Bar and grill', null, false);

insert into place (area, name, kind, latitude, longitude, town, cuisine, note, closed) values
  ('Fort Collins', 'Pinball Jones', 'Sights', 40.587, -105.076, null, null, null, false),
  ('Fort Collins', 'The Bean Cycle', 'Food', 40.588, -105.075, null, 'Coffee shop', null, false),
  ('Fort Collins', 'The Elizabeth Hotel, Autograph Collection', 'Stays', 40.588, -105.074, null, null, null, false),
  ('Fort Collins', 'The Still Whiskey Steaks', 'Food', 40.588, -105.077, null, 'Steakhouse', null, false),
  ('Fort Collins', 'Sonny Lubick Steakhouse', 'Food', 40.587, -105.077, null, 'Steakhouse', null, false),
  ('Fort Collins', 'The Regional', 'Food', 40.586, -105.079, null, 'Comfort food', null, false),
  ('Fort Collins', 'RARE Italian', 'Food', 40.587, -105.077, null, 'Italian', null, false),
  ('Fort Collins', 'Elliot’s Martini Bar', 'Drinks', 40.589, -105.075, null, 'Cocktail bar', null, false),
  ('Fort Collins', 'DC Oakes Brewhouse And Eatery', 'Drinks', 40.523, -105.012, null, 'Brewery', null, false),
  ('Fort Collins', 'Austin’s American Grill', 'Food', 40.587, -105.077, null, 'American', null, false),
  ('Fort Collins', 'Los Chingones', 'Food', 40.523, -105.012, null, null, null, false),
  ('Fort Collins', 'Rally5 Crafted Eats & Bar', 'Drinks', 40.524, -105.034, null, 'Sports bar', null, false),
  ('Fort Collins', 'Masa Hibachi Steakhouse & Sushi', 'Food', 40.524, -105.033, null, 'Japanese', null, false);

insert into place (area, name, kind, latitude, longitude, town, cuisine, note, closed) values
  ('Las Vegas', 'Delilah', 'Food', 36.127, -115.165, null, 'American', null, false),
  ('Las Vegas', 'Best Friend', 'Food', 36.105, -115.174, null, 'Korean', null, false),
  ('Las Vegas', 'Bellagio Hotel & Casino', 'Stays', 36.113, -115.177, null, null, null, false),
  ('Las Vegas', 'Javier’s', 'Drinks', 36.107, -115.176, null, 'Mexican', null, false),
  ('Las Vegas', 'CATCH', 'Food', 36.108, -115.176, null, 'Seafood', null, false),
  ('Las Vegas', 'Sushi Roku Las Vegas', 'Food', 36.119, -115.173, null, 'Sushi', null, false),
  ('Las Vegas', 'Osaka Sunset', 'Food', 36.126, -115.215, null, 'Tapas bar', null, false),
  ('Las Vegas', 'Nobu Caesars Palace Las Vegas', 'Stays', 36.117, -115.175, null, null, null, false),
  ('Las Vegas', 'Bouchon at The Venetian', 'Food', 36.121, -115.169, null, 'French', null, false),
  ('Las Vegas', 'Gordon Ramsay Steak', 'Food', 36.113, -115.171, null, 'Steakhouse', null, false),
  ('Las Vegas', 'Amalfi by Bobby Flay', 'Food', 36.117, -115.175, null, 'Italian', null, false),
  ('Las Vegas', 'Las Vegas Marriott', 'Stays', 36.132, -115.157, null, null, null, false),
  ('Las Vegas', 'Momofuku', 'Food', 36.11, -115.174, null, 'Asian fusion', null, false);

insert into place (area, name, kind, latitude, longitude, town, cuisine, note, closed) values
  ('Los Angeles', 'Roy’s Restaurant', 'Food', 33.804, -117.912, 'Anaheim', 'Hawaiian', null, false),
  ('Los Angeles', 'The Pier House', 'Food', 33.979, -118.467, 'Marina del Rey', null, null, false),
  ('Los Angeles', 'The Venice Whaler', 'Food', 33.979, -118.467, null, 'Bar and grill', null, false),
  ('Los Angeles', 'Yamashiro Hollywood', 'Food', 34.106, -118.342, null, 'Japanese', null, false);

insert into place (area, name, kind, latitude, longitude, town, cuisine, note, closed) values
  ('San Diego', 'USS Midway Museum', 'Sights', 32.714, -117.175, null, null, null, false),
  ('San Diego', 'San Diego Zoo', 'Sights', 32.736, -117.151, null, null, null, false),
  ('San Diego', 'Lahaina Beach House', 'Food', 32.792, -117.255, null, 'Bar and grill', null, false),
  ('San Diego', 'Catamaran Resort Hotel and Spa', 'Stays', 32.79, -117.253, null, null, null, false),
  ('San Diego', 'PB Shore Club', 'Drinks', 32.794, -117.256, null, 'Pub', null, false),
  ('San Diego', 'Palmys Cafe', 'Food', 32.798, -117.252, null, 'Cafe', null, false),
  ('San Diego', 'Clayton’s Coffee Shop', 'Food', 32.686, -117.179, 'Coronado', 'Diner', null, false),
  ('San Diego', 'The Duck Dive', 'Food', 32.799, -117.256, null, 'American', null, false),
  ('San Diego', 'La Perla De Michoacán', 'Food', 32.798, -117.256, null, null, null, false),
  ('San Diego', 'Oscars Mexican Seafood', 'Food', 32.798, -117.257, null, 'Mexican', null, false),
  ('San Diego', 'King and Queen Cantina', 'Drinks', 32.721, -117.169, null, 'Cocktail bar', null, false),
  ('San Diego', 'Landini’s Pizzeria', 'Food', 32.724, -117.168, null, 'Pizza', null, false),
  ('San Diego', 'Harumama Noodles + Buns (Little Italy)', 'Food', 32.725, -117.168, null, null, null, false),
  ('San Diego', 'The Double Deuce', 'Food', 32.714, -117.16, null, 'Bar and grill', null, false),
  ('San Diego', 'Hotel Republic San Diego, Autograph Collection', 'Stays', 32.718, -117.167, null, null, null, false),
  ('San Diego', 'Pacific Terrace Hotel', 'Stays', 32.8, -117.258, null, null, null, false),
  ('San Diego', 'Din Tai Fung', 'Food', 32.872, -117.212, null, 'Dim sum', null, false),
  ('San Diego', 'Brigantine Seafood & Oyster Bar', 'Food', 32.72, -117.174, null, 'Seafood', null, false),
  ('San Diego', 'Mavericks Beach Club', 'Food', 32.797, -117.255, null, 'Bar and grill', null, false),
  ('San Diego', 'False Idol', 'Drinks', 32.721, -117.169, null, 'Tiki bar', null, false),
  ('San Diego', 'Craft & Commerce', 'Food', 32.721, -117.169, null, null, null, false),
  ('San Diego', 'The Grass Skirt', 'Drinks', 32.796, -117.253, null, 'Tiki bar', null, false),
  ('San Diego', 'Seneca Trattoria', 'Food', 32.716, -117.172, null, 'Italian', null, false),
  ('San Diego', 'The Henry', 'Food', 32.685, -117.179, 'Coronado', 'American', null, false),
  ('San Diego', 'Born and Raised', 'Food', 32.725, -117.168, null, 'Steakhouse', null, false),
  ('San Diego', 'Torrey Pines State Beach', 'Sights', 32.937, -117.262, null, null, null, false),
  ('San Diego', 'Ho Chi Minh Trail - Beach Access', 'Sights', 32.884, -117.253, null, null, null, false),
  ('San Diego', 'Woody’s Breakfast And Burgers', 'Food', 32.791, -117.255, null, 'Breakfast and brunch', null, false),
  ('San Diego', 'Enoteca Adriano', 'Food', 32.803, -117.254, null, 'Italian', null, false);

insert into place (area, name, kind, latitude, longitude, town, cuisine, note, closed) values
  ('Alaska', 'Flattop Mountain', 'Sights', 61.091, -149.665, null, null, null, false),
  ('Alaska', 'Winner Creek Trail', 'Sights', 60.963, -149.106, null, null, null, false),
  ('Alaska', 'Alaska Wildlife Conservation Center', 'Sights', 60.825, -148.983, null, null, null, false),
  ('Alaska', 'White Spot Cafe', 'Food', 61.219, -149.884, 'Anchorage', 'Diner', null, false);

insert into place (area, name, kind, latitude, longitude, town, cuisine, note, closed) values
  ('Montréal', 'Le Cathcart', 'Food', 45.501, -73.569, null, null, null, false),
  ('Montréal', 'Hôtel Alt Montréal', 'Stays', 45.493, -73.557, null, null, null, false),
  ('Montréal', 'Joverse', 'Drinks', 45.506, -73.557, null, 'Nightlife venue', null, false),
  ('Montréal', 'Philemon Bar', 'Drinks', 45.504, -73.555, null, 'Wine bar', null, false),
  ('Montréal', 'Soubois', 'Drinks', 45.501, -73.575, null, 'Cocktail bar', null, false),
  ('Montréal', 'Bord’Elle Boutique Bar & Eatery', 'Drinks', 45.502, -73.56, null, 'Cocktail bar', null, false),
  ('Montréal', 'Somwhr Liquor Lounge', 'Drinks', 45.502, -73.559, null, 'Lounge', null, false),
  ('Montréal', 'Don B Comber', 'Drinks', 45.514, -73.573, null, 'Dive bar', null, false),
  ('Montréal', 'Flyjin', 'Food', 45.502, -73.557, null, 'Asian fusion', null, false),
  ('Montréal', 'Cloakroom Bar', 'Drinks', 45.499, -73.578, null, 'Cocktail bar', null, false),
  ('Montréal', 'The Coldroom', 'Drinks', 45.507, -73.553, null, 'Cocktail bar', null, false),
  ('Montréal', 'Le Bremner', 'Food', 45.509, -73.552, null, 'Seafood', null, false),
  ('Montréal', 'Grinder Viandes & Vins', 'Food', 45.489, -73.568, null, 'Steakhouse', null, false),
  ('Montréal', 'Foxy', 'Food', 45.489, -73.568, null, 'Steakhouse', null, false),
  ('Montréal', 'Le Bon Vivant', 'Food', 45.482, -73.577, null, 'Gastropub', null, false),
  ('Montréal', 'Montréal-Pierre Elliott Trudeau International Airport', 'Travel', 45.466, -73.745, null, null, null, false),
  ('Montréal', 'Le Centre Sheraton Montreal Hotel', 'Stays', 45.498, -73.571, null, null, null, false);

insert into place (area, name, kind, latitude, longitude, town, cuisine, note, closed) values
  ('Québec City', 'Restaurant La Buche', 'Food', 46.811, -71.208, null, 'Canadian', null, false),
  ('Québec City', 'Chez Boulay-bistro boréal', 'Food', 46.814, -71.211, null, 'Regional', null, false),
  ('Québec City', 'Chez Ashton', 'Food', 46.814, -71.21, null, 'Fast food', null, false),
  ('Québec City', 'L’Atelier', 'Food', 46.806, -71.217, null, 'Gastropub', null, false),
  ('Québec City', 'Voltigeurs de Québec Armoury', 'Sights', 46.807, -71.214, null, null, null, false),
  ('Québec City', 'Hôtel Le Concorde Québec', 'Stays', 46.805, -71.217, null, null, null, false),
  ('Québec City', 'Hôtel Château Laurier', 'Stays', 46.806, -71.215, null, null, null, false);

insert into place (area, name, kind, latitude, longitude, town, cuisine, note, closed) values
  ('Ottawa', 'Ottawa', 'Towns', 45.422, -75.697, null, null, null, false);

insert into place (area, name, kind, latitude, longitude, town, cuisine, note, closed) values
  ('Monterrey', 'Topgolf Monterrey', 'Sights', 25.667, -100.384, 'San Pedro Garza García', null, null, false),
  ('Monterrey', 'Meseta del Pinal', 'Sights', 25.604, -100.331, null, null, null, false),
  ('Monterrey', 'Vereda al Copete de las Águilas', 'Sights', 25.594, -100.335, null, null, null, false),
  ('Monterrey', 'Museo del Acero Horno 3', 'Sights', 25.676, -100.283, null, null, null, false),
  ('Monterrey', 'Mochomos', 'Food', 25.651, -100.333, 'San Pedro Garza García', 'Steakhouse', null, false),
  ('Monterrey', 'El Lingote', 'Food', 25.676, -100.282, null, null, null, false),
  ('Monterrey', 'Cosmo San Pedro', 'Drinks', 25.66, -100.367, 'San Pedro Garza García', 'Dance club', null, false),
  ('Monterrey', 'Los Fresnos Restaurante (Suc. San Pedro)', 'Food', 25.652, -100.333, 'San Pedro Garza García', 'Mexican', null, false);

insert into place (area, name, kind, latitude, longitude, town, cuisine, note, closed) values
  ('Querétaro', 'Hotel Hacienda Jurica by Brisas', 'Stays', 20.675, -100.455, null, null, null, false),
  ('Querétaro', 'Santiago de Querétaro', 'Sights', 20.589, -100.39, null, null, null, false);

insert into place (area, name, kind, latitude, longitude, town, cuisine, note, closed) values
  ('Cancún', 'Cancún', 'Towns', 21.162, -86.852, null, null, null, false);

insert into place (area, name, kind, latitude, longitude, town, cuisine, note, closed) values
  ('Dominican Republic', 'Punta Cana', 'Towns', 18.555, -68.372, null, null, null, false),
  ('Dominican Republic', 'Santo Domingo Province', 'Work', 18.51, -69.84, null, null, null, false);

insert into place (area, name, kind, latitude, longitude, town, cuisine, note, closed) values
  ('Paris', 'Le Flash', 'Drinks', 48.832, 2.328, null, 'Pub', null, false),
  ('Paris', 'Les enfants du marché', 'Food', 48.863, 2.362, null, 'French', null, false),
  ('Paris', 'Jixiao’s Buns', 'Food', 48.854, 2.343, null, 'Chinese', null, false),
  ('Paris', 'Pâtisserie Désiré', 'Food', 48.831, 2.328, null, null, null, false),
  ('Paris', 'Fontainebleau', 'Sights', 48.404, 2.7, null, null, null, false),
  ('Paris', 'Provins', 'Sights', 48.56, 3.299, null, null, null, false),
  ('Paris', 'Palace of Versailles', 'Sights', 48.805, 2.12, 'Versailles', null, null, false),
  ('Paris', 'The Caféothèque of Paris', 'Food', 48.854, 2.356, null, 'Cafe', null, false),
  ('Paris', 'Café Daguerre', 'Food', 48.833, 2.331, null, 'French', null, false),
  ('Paris', 'Trois Fois plus de Piment', 'Food', 48.863, 2.352, null, 'Chinese', null, false),
  ('Paris', 'Les Ombres', 'Food', 48.862, 2.299, null, 'French', null, false),
  ('Paris', 'Flesh', 'Food', 48.882, 2.333, null, 'Barbecue', null, false),
  ('Paris', 'The Beast', 'Food', 48.87, 2.38, null, null, null, false),
  ('Paris', 'Ten Belles Bread', 'Food', 48.858, 2.374, null, 'Bakery', null, false),
  ('Paris', 'Comme à Lisbonne', 'Food', 48.857, 2.356, null, 'Portuguese', null, false),
  ('Paris', 'Le BHV Marais', 'Shops', 48.857, 2.352, null, null, null, false),
  ('Paris', 'Printemps Haussmann', 'Shops', 48.874, 2.328, null, null, null, false),
  ('Paris', 'Mandarin Oriental, Paris', 'Stays', 48.867, 2.327, null, null, null, false),
  ('Paris', 'Shangri-La Hotel, Paris', 'Stays', 48.864, 2.293, null, null, null, false),
  ('Paris', 'Epicure', 'Food', 48.872, 2.315, null, 'French', null, false),
  ('Paris', 'Le Cinq', 'Food', 48.869, 2.301, null, 'French', null, false),
  ('Paris', 'Les Climats', 'Food', 48.859, 2.328, null, 'French', null, true),
  ('Paris', 'L’Oliveto Paris', 'Food', 48.853, 2.336, null, 'Italian', null, false),
  ('Paris', 'Bistro Caminito', 'Food', 48.868, 2.348, null, 'Argentine', null, false),
  ('Paris', 'Ze Kitchen Galerie', 'Food', 48.855, 2.341, null, 'French', null, false),
  ('Paris', 'Frenchie wine bar', 'Food', 48.868, 2.348, null, 'French', null, false),
  ('Paris', 'Pierre Hermé', 'Food', 48.851, 2.333, null, 'Bakery', null, false),
  ('Paris', 'Angelina Paris', 'Food', 48.865, 2.328, null, 'Tea room', null, false),
  ('Paris', 'Ladurée Paris Champs Elysées', 'Food', 48.871, 2.303, null, 'Cafe', null, false),
  ('Paris', 'Aux Merveilleux de Fred', 'Food', 48.85, 2.349, null, 'Dessert shop', null, false),
  ('Paris', 'Happy Nouilles', 'Food', 48.865, 2.355, null, 'Ramen', null, false),
  ('Paris', 'EnYaa', 'Food', 48.866, 2.337, null, 'Japanese', null, false),
  ('Paris', 'Ippudo', 'Food', 48.865, 2.345, null, 'Japanese', null, false),
  ('Paris', 'Fromagerie Laurent Dubois Bastille', 'Food', 48.855, 2.362, null, 'Cheese shop', null, false),
  ('Paris', 'Frédéric Simonin', 'Food', 48.88, 2.294, null, 'French', null, false),
  ('Paris', 'Au Bistrot d’à Côté', 'Food', 48.834, 2.328, null, 'French', null, false),
  ('Paris', 'L’as du Fallafel', 'Food', 48.857, 2.359, null, 'Falafel', null, false),
  ('Paris', 'La Cantine du Troquet', 'Food', 48.848, 2.323, null, 'French', null, false),
  ('Paris', 'La Crêperie Bretonne', 'Food', 48.842, 2.325, null, 'Pancake house', null, false),
  ('Paris', 'Eiffel Tower', 'Sights', 48.858, 2.294, null, null, null, false),
  ('Paris', 'Treize Bakery Paris', 'Food', 48.849, 2.34, null, null, null, false),
  ('Paris', 'Luxembourg Gardens', 'Sights', 48.847, 2.336, null, null, null, false),
  ('Paris', 'Le Perchoir', 'Drinks', 48.865, 2.382, null, 'Cocktail bar', null, false),
  ('Paris', 'Wanderlust', 'Drinks', 48.84, 2.371, null, 'Cocktail bar', null, false),
  ('Paris', 'Moonshiner', 'Drinks', 48.854, 2.368, null, 'Cocktail bar', null, false),
  ('Paris', 'Prescription Cocktail Club', 'Drinks', 48.855, 2.338, null, 'Cocktail bar', null, false),
  ('Paris', 'FLOW Paris', 'Drinks', 48.863, 2.315, null, 'Cocktail bar', null, false),
  ('Paris', 'Le Comptoir Général', 'Drinks', 48.872, 2.365, null, 'Cocktail bar', null, false),
  ('Paris', 'Glass', 'Drinks', 48.882, 2.337, null, 'Cocktail bar', null, false),
  ('Paris', 'Fromagerie Vacroux', 'Food', 48.833, 2.331, null, 'Cheese shop', null, false),
  ('Paris', 'Catacombs of Paris', 'Sights', 48.834, 2.332, null, null, null, false),
  ('Paris', 'Merci', 'Shops', 48.861, 2.367, null, null, null, false),
  ('Paris', 'Île Saint-Louis', 'Sights', 48.852, 2.357, null, null, null, false),
  ('Paris', 'Invalides', 'Travel', 48.859, 2.314, null, null, null, false),
  ('Paris', 'Pont Alexandre III', 'Sights', 48.864, 2.314, null, null, null, false),
  ('Paris', 'Otium', 'Food', 48.88, 2.335, null, 'Smoothie juice bar', null, false),
  ('Paris', 'Sacré-Cœur Basilica', 'Sights', 48.887, 2.343, null, null, null, false),
  ('Paris', 'Candelaria', 'Food', 48.863, 2.364, null, 'Tapas bar', null, false),
  ('Paris', 'Big Fernand Paris Montorgueil', 'Food', 48.866, 2.348, null, 'Burger', null, false),
  ('Paris', 'Blue Elephant', 'Food', 48.856, 2.374, null, 'Thai', null, false),
  ('Paris', 'L’avant Comptoir De La Mer', 'Food', 48.852, 2.339, null, 'French', null, false),
  ('Paris', 'Rue des Rosiers', 'Sights', 48.857, 2.36, null, null, null, false),
  ('Paris', 'Tuileries Garden', 'Sights', 48.863, 2.327, null, null, null, false),
  ('Paris', 'Louvre Museum', 'Sights', 48.861, 2.338, null, null, null, false),
  ('Paris', 'Bastille Market', 'Shops', 48.855, 2.368, null, null, null, false),
  ('Paris', 'Café de l’Homme', 'Food', 48.862, 2.288, null, 'French', null, false);

insert into place (area, name, kind, latitude, longitude, town, cuisine, note, closed) values
  ('Normandy', 'Mont Saint-Michel', 'Sights', 48.636, -1.511, null, null, null, false),
  ('Normandy', 'Omaha Beach', 'Sights', 49.37, -0.871, null, null, null, false),
  ('Normandy', 'Monet’s Garden', 'Sights', 49.075, 1.534, null, null, null, false),
  ('Normandy', 'Pointe du Hoc', 'Sights', 49.397, -0.989, null, null, null, false),
  ('Normandy', 'The Cliffs at Etretat', 'Sights', 49.707, 0.194, null, null, null, false),
  ('Normandy', 'La Falaise d’Amont', 'Sights', 49.714, 0.207, 'Étretat', null, null, false),
  ('Normandy', 'Giverny', 'Sights', 49.077, 1.529, null, null, null, false);

insert into place (area, name, kind, latitude, longitude, town, cuisine, note, closed) values
  ('South of France', 'L’insouciant', 'Food', 45.214, 4.345, 'Dunières', 'Burger', null, false),
  ('South of France', 'Les Enfants Rouges', 'Drinks', 43.61, 3.876, 'Montpellier', 'Bar', null, false);

insert into place (area, name, kind, latitude, longitude, town, cuisine, note, closed) values
  ('Barcelona', 'El Pintor', 'Food', 41.383, 2.176, null, 'Mediterranean', null, false),
  ('Barcelona', 'Temple of the Sacred Heart of Jesus', 'Sights', 41.422, 2.119, null, null, null, false),
  ('Barcelona', 'Tapeo', 'Food', 41.385, 2.182, null, 'Tapas bar', null, false),
  ('Barcelona', 'Montserrat', 'Sights', 41.596, 1.83, 'Monistrol de Montserrat', null, null, false),
  ('Barcelona', 'Mercat de la Boqueria', 'Food', 41.382, 2.172, null, 'Farmers market', null, false),
  ('Barcelona', 'Milk', 'Food', 41.381, 2.18, null, 'Breakfast and brunch', null, false),
  ('Barcelona', 'Plaça de Catalunya', 'Sights', 41.387, 2.17, null, null, null, false),
  ('Barcelona', 'Paradiso', 'Drinks', 41.384, 2.184, null, 'Cocktail bar', null, false),
  ('Barcelona', 'Jardins de Mossèn Cinto Verdaguer', 'Sights', 41.367, 2.165, null, null, null, false),
  ('Barcelona', 'Barcelona Botanical Garden', 'Sights', 41.362, 2.157, null, null, null, false),
  ('Barcelona', 'Ciutadella Park', 'Sights', 41.388, 2.186, null, null, null, false),
  ('Barcelona', 'Barceloneta Beach', 'Sights', 41.378, 2.192, null, null, null, false),
  ('Barcelona', 'Oaxaca Cuina Mexicana', 'Food', 41.382, 2.184, null, 'Mexican', null, false),
  ('Barcelona', 'La Sagrada Familia', 'Sights', 41.404, 2.174, null, null, null, false),
  ('Barcelona', 'La Pedrera-Casa Milà', 'Sights', 41.395, 2.162, null, null, null, false),
  ('Barcelona', 'Hotel Duquesa de Cardona Barcelona', 'Stays', 41.38, 2.18, null, null, null, false);

insert into place (area, name, kind, latitude, longitude, town, cuisine, note, closed) values
  ('Copenhagen', 'Gaia Cocktails', 'Drinks', 55.679, 12.568, null, 'Cocktail bar', null, false),
  ('Copenhagen', 'Torvehallerne', 'Food', 55.684, 12.569, null, null, null, false),
  ('Copenhagen', 'Brace', 'Food', 55.679, 12.569, null, 'Scandinavian', null, false),
  ('Copenhagen', 'Freetown Christiania', 'Sights', 55.673, 12.596, null, null, null, false),
  ('Copenhagen', 'Lidkoeb', 'Drinks', 55.673, 12.552, null, 'Cocktail bar', null, false),
  ('Copenhagen', 'Ruby', 'Drinks', 55.677, 12.577, null, 'Cocktail bar', null, false),
  ('Copenhagen', 'Tigermom', 'Food', 55.692, 12.567, null, null, null, false),
  ('Copenhagen', 'Copenhagen Zoo', 'Sights', 55.672, 12.521, 'Frederiksberg', null, null, false),
  ('Copenhagen', 'Geranium', 'Food', 55.704, 12.572, null, 'Fine dining', null, false),
  ('Copenhagen', 'Høst', 'Food', 55.683, 12.566, null, 'Scandinavian', null, false),
  ('Copenhagen', 'Empire Cinema', 'Sights', 55.692, 12.556, null, null, null, false),
  ('Copenhagen', 'The Union Kitchen', 'Food', 55.681, 12.589, null, 'Meatballs', null, false),
  ('Copenhagen', 'Mother', 'Food', 55.669, 12.558, null, 'Pizza', null, false),
  ('Copenhagen', 'The Little Mermaid', 'Sights', 55.693, 12.599, null, null, null, false),
  ('Copenhagen', 'Cofoco', 'Food', 55.672, 12.558, null, 'Scandinavian', null, false),
  ('Copenhagen', 'Nyhavn', 'Sights', 55.68, 12.591, null, null, null, false),
  ('Copenhagen', 'Tivoli Gardens', 'Sights', 55.674, 12.568, null, null, null, false),
  ('Copenhagen', 'Nørrebro', 'Sights', 55.694, 12.549, null, null, null, false),
  ('Copenhagen', 'Bæst', 'Food', 55.692, 12.556, null, 'Italian', null, false),
  ('Copenhagen', 'Copenhagen Admiral Hotel', 'Stays', 55.682, 12.594, null, null, null, false),
  ('Copenhagen', 'Chao Viet Kitchen', 'Food', 55.677, 12.571, null, null, null, false),
  ('Copenhagen', 'First Hotel Mayfair', 'Stays', 55.673, 12.562, null, null, null, false),
  ('Copenhagen', 'Copenhagen', 'Sights', 55.676, 12.568, null, null, null, false),
  ('Copenhagen', 'Warpigs Brewpub', 'Food', 55.669, 12.56, null, 'Barbecue', null, false),
  ('Copenhagen', 'Arkadevej Terminal 3', 'Travel', 55.629, 12.648, 'Kastrup', null, null, false),
  ('Copenhagen', 'Kongens Nytorv', 'Sights', 55.679, 12.585, null, null, null, false),
  ('Copenhagen', 'Skindbuksen', 'Food', 55.68, 12.584, null, 'Scandinavian', null, false),
  ('Copenhagen', 'NOHO', 'Drinks', 55.668, 12.558, null, 'Cocktail bar', null, false),
  ('Copenhagen', 'Cafe Nemoland', 'Food', 55.673, 12.6, null, null, null, false),
  ('Copenhagen', 'Wakeup Copenhagen', 'Stays', 55.683, 12.584, null, null, null, false),
  ('Copenhagen', 'Copenhagen Central Station', 'Travel', 55.673, 12.565, null, null, null, false),
  ('Copenhagen', 'Lagkagehuset', 'Food', 55.673, 12.591, null, 'Bakery', null, false),
  ('Copenhagen', 'Den Grå Hal', 'Sights', 55.675, 12.601, null, null, null, false),
  ('Copenhagen', 'Loppen', 'Sights', 55.674, 12.597, null, null, null, false);

insert into place (area, name, kind, latitude, longitude, town, cuisine, note, closed) values
  ('Odense', 'Bluefin Odense', 'Food', 55.395, 10.385, null, 'Sushi', null, false),
  ('Odense', 'GOMA', 'Food', 55.398, 10.38, null, 'Japanese', 'Best food in Odense', false),
  ('Odense', 'H. C. Andersens House', 'Sights', 55.399, 10.391, null, null, null, false),
  ('Odense', 'Restaurant Klosterkroen', 'Food', 55.396, 10.387, null, 'Danish', null, false),
  ('Odense', 'Olivia Brasserie - Restaurant Odense', 'Food', 55.396, 10.383, null, 'French', null, false),
  ('Odense', 'Kok & Vin', 'Food', 55.397, 10.384, null, 'French', null, false),
  ('Odense', 'Burger Anarchy', 'Food', 55.398, 10.389, null, null, null, false),
  ('Odense', 'Old Irish Pub', 'Drinks', 55.395, 10.384, null, 'Pub', null, false),
  ('Odense', 'Marcantonio Trattoria - Pizzeria', 'Food', 55.396, 10.383, null, 'Italian', null, false),
  ('Odense', 'Odense Train Station', 'Travel', 55.402, 10.387, null, null, null, false),
  ('Odense', 'Café Skt Gertruds', 'Food', 55.396, 10.386, null, 'Regional', null, false),
  ('Odense', 'First Hotel Grand', 'Stays', 55.397, 10.385, null, null, null, false);

insert into place (area, name, kind, latitude, longitude, town, cuisine, note, closed) values
  ('Dublin', 'O’Sheas Restaurant', 'Food', 53.345, -6.262, null, 'Irish', null, false),
  ('Dublin', 'The Shelbourne, Autograph Collection', 'Stays', 53.339, -6.256, null, null, null, false),
  ('Dublin', 'Quays', 'Drinks', 53.346, -6.263, null, 'Irish pub', null, false),
  ('Dublin', 'Leo Burdock Christchurch', 'Food', 53.343, -6.27, null, 'Fish and chips', null, false),
  ('Dublin', 'John Kavanagh The Gravediggers', 'Drinks', 53.37, -6.272, null, 'Irish pub', 'Best pint of Guinness', false),
  ('Dublin', 'Darkey Kelly’s', 'Drinks', 53.344, -6.27, null, 'Irish pub', null, false),
  ('Dublin', 'The Black Forge Inn', 'Food', 53.324, -6.326, null, 'Gastropub', null, false),
  ('Dublin', 'The West End', 'Food', 53.345, -6.269, null, 'Cafe', 'Coffee', false),
  ('Dublin', 'Buskers on the Ball', 'Drinks', 53.346, -6.26, null, 'Sports bar', 'Pool', false),
  ('Dublin', 'Laughter Lounge', 'Sights', 53.348, -6.258, null, null, null, false),
  ('Dublin', 'The Camden', 'Drinks', 53.336, -6.266, null, 'Sports bar', null, false),
  ('Dublin', 'The Brazen Head', 'Drinks', 53.345, -6.276, null, 'Irish pub', null, false),
  ('Dublin', 'The Westin Dublin', 'Stays', 53.346, -6.259, null, null, null, false),
  ('Dublin', 'Phoenix Park Bikes', 'Sights', 53.348, -6.297, null, null, null, false),
  ('Dublin', 'Phoenix Park', 'Sights', 53.356, -6.33, null, null, null, false),
  ('Dublin', 'The Vintage Kitchen', 'Food', 53.347, -6.256, null, null, null, false),
  ('Dublin', 'The Old Spot', 'Food', 53.337, -6.233, null, 'Gastropub', null, false),
  ('Dublin', 'The Fumbally', 'Food', 53.337, -6.273, null, 'Cafe', null, false),
  ('Dublin', 'Bunsen Temple Bar', 'Food', 53.346, -6.264, null, 'Burger', null, false),
  ('Dublin', 'The Winding Stair', 'Food', 53.347, -6.264, null, 'Irish', null, false),
  ('Dublin', 'Chapter One Restaurant', 'Food', 53.354, -6.264, null, 'Irish', null, false),
  ('Dublin', 'Brother Hubbard (North)', 'Food', 53.347, -6.268, null, 'Coffee shop', null, false),
  ('Dublin', 'Jameson Distillery Bow St.', 'Sights', 53.348, -6.277, null, null, null, false),
  ('Dublin', 'Guinness Storehouse', 'Sights', 53.342, -6.287, null, null, null, false),
  ('Dublin', 'Barnacles Hostel Dublin', 'Stays', 53.345, -6.264, null, null, null, false),
  ('Dublin', 'The Hairy Lemon', 'Drinks', 53.341, -6.264, null, 'Irish pub', null, false),
  ('Dublin', 'Trinity Bar & Venue', 'Drinks', 53.344, -6.264, null, 'Sports bar', null, false),
  ('Dublin', 'The Temple Bar', 'Drinks', 53.345, -6.264, null, 'Pub', null, false),
  ('Dublin', 'Gallaghers Boxty House', 'Food', 53.346, -6.262, null, 'Irish', null, false);

insert into place (area, name, kind, latitude, longitude, town, cuisine, note, closed) values
  ('Galway and Clare', 'Tig Coili', 'Drinks', 53.272, -9.054, 'Galway', 'Irish pub', null, false),
  ('Galway and Clare', 'The Quays Bar and Restaurant', 'Drinks', 53.271, -9.054, 'Galway', 'Pub', null, false),
  ('Galway and Clare', 'Cliffs of Moher', 'Sights', 52.972, -9.431, 'Ennis', null, null, false),
  ('Galway and Clare', 'Burren National Park', 'Sights', 52.945, -9.063, 'Ennis', null, null, false),
  ('Galway and Clare', 'Hazel Mountain Chocolate', 'Food', 53.126, -9.048, null, 'Chocolatier', null, false);

insert into place (area, name, kind, latitude, longitude, town, cuisine, note, closed) values
  ('Cork', 'Koto', 'Food', 51.899, -8.474, null, 'Asian fusion', null, false),
  ('Cork', 'The Oliver Plunkett', 'Drinks', 51.898, -8.47, null, 'Irish pub', null, false),
  ('Cork', 'Mutton Lane Inn', 'Drinks', 51.898, -8.474, null, 'Irish pub', null, false),
  ('Cork', 'The Crane Lane Theatre', 'Sights', 51.898, -8.47, null, null, null, false),
  ('Cork', 'The English Market', 'Food', 51.898, -8.475, null, 'Farmers market', null, false);

insert into place (area, name, kind, latitude, longitude, town, cuisine, note, closed) values
  ('England', 'London', 'Towns', 51.507, -0.128, null, null, null, false),
  ('England', 'Harwich', 'Towns', 51.935, 1.26, null, null, null, false);

insert into place (area, name, kind, latitude, longitude, town, cuisine, note, closed) values
  ('Amsterdam', 'Amsterdam', 'Towns', 52.37, 4.895, null, null, null, false);

insert into place (area, name, kind, latitude, longitude, town, cuisine, note, closed) values
  ('Paros', 'Barbarossa Restaurant', 'Food', 37.125, 25.237, null, 'Seafood', 'Expensive/touristy and not the best food but still good. Go for the environment', false),
  ('Paros', 'Kafeneion i Palia Agora', 'Food', 37.124, 25.239, 'Ampelas', null, 'Best cheap authentic food', false),
  ('Paros', 'Pita Frank', 'Food', 37.124, 25.237, null, 'Barbecue', 'Best gyro', false),
  ('Paros', 'Barbarossa Bar', 'Food', 37.125, 25.238, null, 'Greek', null, false),
  ('Paros', 'Sousouro', 'Food', 37.124, 25.238, null, 'Breakfast', null, false),
  ('Paros', 'Matzourana', 'Food', 37.118, 25.243, 'Naousa', 'Greek', null, false),
  ('Paros', 'Moraitis Winery', 'Drinks', 37.123, 25.244, null, 'Winery', null, false),
  ('Paros', 'Kokou Horse Riding Center', 'Sights', 37.11, 25.248, 'Ampelas', null, null, false),
  ('Paros', 'Paros Horse Riding Center - Thanasis Farm', 'Sights', 37.105, 25.25, null, null, null, false),
  ('Paros', 'Byzantino', 'Food', 37.051, 25.239, null, null, null, false),
  ('Paros', 'Sommaripa Consolato Paros', 'Drinks', 37.125, 25.238, null, 'Cocktail bar', 'Bar', false),
  ('Paros', 'Agosta', 'Drinks', 37.125, 25.238, null, 'Bar', null, false),
  ('Paros', 'Linardo', 'Drinks', 37.125, 25.238, null, 'Bar', 'Club', false),
  ('Paros', 'Captain Pipinos Seafood Taverna', 'Food', 36.974, 25.028, 'Antiparos', null, null, false),
  ('Paros', 'Ouzeri Halaris', 'Food', 37.03, 25.254, 'Piso Livadi', null, null, false),
  ('Paros', 'The Little Green Rocket', 'Food', 37.087, 25.154, null, null, null, false),
  ('Paros', 'Cuore Rosso', 'Food', 37.084, 25.148, null, 'Pizza', null, false),
  ('Paros', 'Siparos Seaside Restaurant', 'Food', 37.126, 25.266, 'Naousa', null, null, false),
  ('Paros', 'Achinos', 'Food', 37.125, 25.237, 'Ampelas', null, null, false),
  ('Paros', 'Shosho Paros', 'Food', 37.124, 25.239, null, 'Greek', null, false),
  ('Paros', 'Tsachpinis-Ouzeri ton Nautikon', 'Food', 37.125, 25.238, null, 'Greek', null, false),
  ('Paros', 'Golden Beach Paros', 'Sights', 37.011, 25.24, null, null, null, false),
  ('Paros', 'Punda Coast', 'Sights', 37.028, 25.252, 'Dryos', null, null, false),
  ('Paros', 'Kalogeros beach', 'Sights', 37.048, 25.27, null, null, null, false),
  ('Paros', 'Santa Maria', 'Sights', 37.132, 25.277, null, null, null, false),
  ('Paros', 'Monastiri beach', 'Sights', 37.146, 25.224, null, null, null, false),
  ('Paros', 'Agioi Anargyroi Beach', 'Sights', 37.125, 25.247, 'Ampelas', null, null, false),
  ('Paros', 'Klarinos Tavern', 'Food', 37.056, 25.206, null, null, null, false),
  ('Paros', 'Kolympethres Beach', 'Sights', 37.129, 25.214, null, null, null, false),
  ('Paros', 'Faragas', 'Drinks', 36.987, 25.155, null, 'Bar', null, false),
  ('Paros', 'Manos Hotel', 'Stays', 37.121, 25.233, null, null, null, false),
  ('Paros', 'Ride Moto Rental', 'Travel', 37.124, 25.242, null, null, null, false),
  ('Paros', 'Ochre Dream Boutique Studios', 'Stays', 37.122, 25.23, 'Naousa', null, null, false),
  ('Paros', 'Paros Airport', 'Travel', 37.022, 25.115, null, null, null, false),
  ('Paros', 'Fotilia Hotel', 'Stays', 37.125, 25.241, null, null, null, false),
  ('Paros', 'Paros Ferry', 'Travel', 37.087, 25.149, null, null, null, false);

insert into place (area, name, kind, latitude, longitude, town, cuisine, note, closed) values
  ('Lefkada', 'Lefkada', 'Sights', 38.707, 20.641, null, null, null, false);

insert into place (area, name, kind, latitude, longitude, town, cuisine, note, closed) values
  ('Sicily', 'Ristorante Profumi di Cous Cous', 'Food', 38.175, 12.735, 'San Vito Lo Capo', 'Italian', null, false),
  ('Sicily', 'Stair of the Turks', 'Sights', 37.29, 13.473, null, null, null, false),
  ('Sicily', 'Ristorante Antichi Sapori', 'Food', 38.016, 12.504, 'Trapani', 'Italian', 'Cous cous', false),
  ('Sicily', 'Il Dolce Angolo di Michele Mineo', 'Food', 38.019, 12.515, 'Trapani', 'Bakery', null, false),
  ('Sicily', 'Spiaggia di San Giuliano', 'Sights', 38.036, 12.536, 'Erice', null, null, false),
  ('Sicily', 'Gelateria Liparoti', 'Food', 38.017, 12.501, 'Trapani', 'Gelato shop', null, false),
  ('Sicily', 'Daiquiri', 'Drinks', 37.851, 15.284, 'Taormina', 'Cocktail bar', null, false),
  ('Sicily', 'Morgana Lounge Bar', 'Drinks', 37.852, 15.287, 'Taormina', 'Cocktail bar', null, false),
  ('Sicily', 'Hotel Ariston', 'Stays', 37.851, 15.293, 'Taormina', null, null, false),
  ('Sicily', 'Pizzeria Villa Zuccaro', 'Food', 37.852, 15.282, 'Taormina', 'Italian', null, false),
  ('Sicily', 'Ristorante Pizzeria Tiramisù Taormina', 'Food', 37.826, 15.269, 'Taormina', null, null, false),
  ('Sicily', 'Milazzo Train Station', 'Travel', 38.197, 15.258, 'Milazzo', null, null, false),
  ('Sicily', 'Milazzo', 'Sights', 38.219, 15.244, null, null, null, false),
  ('Sicily', 'Faraglione Bar', 'Drinks', 38.415, 14.96, 'Lipari', null, null, false),
  ('Sicily', 'Vulcano view point', 'Sights', 38.406, 14.961, 'Lipari', null, null, false),
  ('Sicily', 'Monte Saraceno', 'Sights', 38.389, 14.961, 'Lipari', null, null, false),
  ('Sicily', 'Beach Punta dell’Asino', 'Sights', 38.37, 14.998, 'Lipari', null, null, false),
  ('Sicily', 'Capo Passero', 'Sights', 36.673, 15.11, 'Portopalo di Capo Passero', null, null, false),
  ('Sicily', 'Marzamemi', 'Sights', 36.742, 15.118, 'Pachino', null, null, false),
  ('Sicily', 'Cefalù', 'Sights', 38.035, 14.021, null, null, null, false),
  ('Sicily', 'Trapani', 'Sights', 38.017, 12.536, null, null, null, false),
  ('Sicily', 'Sciacca', 'Sights', 37.509, 13.078, null, null, null, false),
  ('Sicily', 'Mazara del Vallo', 'Sights', 37.655, 12.59, null, null, null, false),
  ('Sicily', 'Valley of the Temples', 'Sights', 37.292, 13.594, 'Agrigento', null, null, false),
  ('Sicily', 'Agrigento', 'Sights', 37.309, 13.586, null, null, null, false),
  ('Sicily', 'Mt Etna', 'Sights', 37.752, 14.995, 'Bronte', null, null, false),
  ('Sicily', 'Mercato del Capo', 'Shops', 38.119, 13.354, 'Palermo', null, null, false),
  ('Sicily', 'Trattoria la Casalinga', 'Food', 38.224, 15.242, 'Milazzo', null, null, false),
  ('Sicily', 'Messina Centrale', 'Travel', 38.185, 15.561, 'Messina', null, null, false),
  ('Sicily', 'San Vito Lo Capo', 'Sights', 38.176, 12.734, null, null, null, false),
  ('Sicily', 'Therasia Resort', 'Stays', 38.43, 14.956, 'Lipari', null, null, false);

insert into place (area, name, kind, latitude, longitude, town, cuisine, note, closed) values
  ('Naples', 'Apollosa', 'Sights', 41.093, 14.699, null, null, null, false),
  ('Naples', 'Benevento', 'Sights', 41.13, 14.783, null, null, null, false),
  ('Naples', 'Officina del Mare', 'Food', 40.828, 14.248, null, 'Seafood', null, false),
  ('Naples', 'Piazza Garibaldi', 'Sights', 40.852, 14.272, null, null, null, false),
  ('Naples', 'Sansevero Chapel Museum', 'Sights', 40.849, 14.255, null, null, null, false),
  ('Naples', 'Castel Nuovo', 'Sights', 40.838, 14.253, null, null, null, false),
  ('Naples', 'Piazza del Plebiscito', 'Sights', 40.836, 14.249, null, null, null, false),
  ('Naples', 'Quartieri Spagnoli', 'Sights', 40.842, 14.247, null, null, null, false),
  ('Naples', 'L’Antica Pizzeria da Michele', 'Food', 40.85, 14.263, null, 'Italian', null, false),
  ('Naples', 'Renaissance Naples Hotel Mediterraneo', 'Stays', 40.841, 14.251, null, null, null, false),
  ('Naples', 'Pizzeria Brandi', 'Food', 40.837, 14.247, null, 'Italian', null, false);

insert into place (area, name, kind, latitude, longitude, town, cuisine, note, closed) values
  ('Florence', 'Florence', 'Towns', 43.77, 11.256, null, null, null, false);

insert into place (area, name, kind, latitude, longitude, town, cuisine, note, closed) values
  ('Venice', 'Venice', 'Towns', 45.441, 12.316, null, null, null, false);

insert into place (area, name, kind, latitude, longitude, town, cuisine, note, closed) values
  ('Trieste', 'Trieste', 'Towns', 45.65, 13.777, null, null, null, false),
  ('Trieste', 'Gorizia', 'Towns', 45.94, 13.62, null, null, null, false);

insert into place (area, name, kind, latitude, longitude, town, cuisine, note, closed) values
  ('Slovenia', 'Nova Gorica', 'Towns', 45.955, 13.649, null, null, null, false),
  ('Slovenia', 'Ljubljana', 'Towns', 46.057, 14.506, null, null, null, false),
  ('Slovenia', 'Lake Bled', 'Towns', 46.364, 14.094, null, null, null, false),
  ('Slovenia', 'Vipava', 'Towns', 45.838, 13.986, null, null, null, false),
  ('Slovenia', 'Piran', 'Towns', 45.528, 13.568, null, null, null, false);

insert into place (area, name, kind, latitude, longitude, town, cuisine, note, closed) values
  ('Istria', 'Opatija', 'Towns', 45.338, 14.305, null, null, null, false),
  ('Istria', 'Pula', 'Towns', 44.867, 13.85, null, null, null, false);

insert into place (area, name, kind, latitude, longitude, town, cuisine, note, closed) values
  ('Boston', 'Norwell', 'Work', 42.162, -70.793, null, null, null, false),
  ('Boston', 'Avedis Zildjian Co Inc', 'Work', 42.162, -70.886, 'Norwell', null, null, false),
  ('Boston', 'Universal Robots', 'Work', 42.347, -71.05, null, null, null, false);

insert into place (area, name, kind, latitude, longitude, town, cuisine, note, closed) values
  ('Massachusetts', 'Electropolishing Systems Inc', 'Work', 41.961, -70.697, 'Plymouth', null, null, false);

insert into place (area, name, kind, latitude, longitude, town, cuisine, note, closed) values
  ('New Hampshire', 'Laconia', 'Work', 43.528, -71.47, null, null, null, false),
  ('New Hampshire', 'Smith’s Tubular Systems', 'Work', 43.544, -71.491, 'Laconia', null, null, false);

insert into place (area, name, kind, latitude, longitude, town, cuisine, note, closed) values
  ('Wisconsin', 'Kenosha', 'Work', 42.585, -87.821, null, null, null, false),
  ('Wisconsin', 'Snap-On Tools', 'Work', 42.557, -87.843, 'Kenosha', null, null, false),
  ('Wisconsin', 'Milwaukee', 'Work', 43.039, -87.906, null, null, null, false),
  ('Wisconsin', 'Fond du Lac', 'Work', 43.773, -88.447, null, null, null, false);

insert into place (area, name, kind, latitude, longitude, town, cuisine, note, closed) values
  ('Iowa', 'Cedar Rapids', 'Work', 41.978, -91.666, null, null, null, false),
  ('Iowa', 'Rockwell Collins', 'Work', 42.032, -91.639, 'Cedar Rapids', null, null, false);

insert into place (area, name, kind, latitude, longitude, town, cuisine, note, closed) values
  ('Los Angeles', 'Los Angeles', 'Work', 34.052, -118.244, null, null, null, false),
  ('Los Angeles', 'SpaceX', 'Work', 33.921, -118.328, null, null, null, false);

insert into place (area, name, kind, latitude, longitude, town, cuisine, note, closed) values
  ('San Diego', 'San Diego', 'Work', 32.716, -117.161, null, null, null, false),
  ('San Diego', 'Marine Corps Base Camp Pendleton', 'Work', 33.23, -117.381, null, null, null, false);

insert into place (area, name, kind, latitude, longitude, town, cuisine, note, closed) values
  ('San Francisco', 'San Francisco', 'Work', 37.775, -122.419, null, null, null, false);

insert into place (area, name, kind, latitude, longitude, town, cuisine, note, closed) values
  ('Utah', 'Salt Lake City', 'Work', 40.761, -111.891, null, null, null, false),
  ('Utah', 'Merit Medical Systems Inc', 'Work', 40.571, -111.936, null, null, null, false);

insert into place (area, name, kind, latitude, longitude, town, cuisine, note, closed) values
  ('Missouri', 'St. Louis', 'Work', 38.627, -90.199, null, null, null, false),
  ('Missouri', 'Metal Container Corporation', 'Work', 38.598, -90.209, 'St. Louis', null, null, false),
  ('Missouri', 'HTE Technologies', 'Work', 38.696, -90.439, null, null, null, false),
  ('Missouri', 'Joplin', 'Work', 37.084, -94.513, null, null, null, false),
  ('Missouri', 'Kansas City', 'Work', 39.1, -94.579, null, null, null, false),
  ('Missouri', 'Dwyer Instruments Inc', 'Work', 38.889, -94.543, 'Kansas City', null, null, false);

insert into place (area, name, kind, latitude, longitude, town, cuisine, note, closed) values
  ('Kansas', 'Wichita', 'Work', 37.687, -97.33, null, null, null, false);

insert into place (area, name, kind, latitude, longitude, town, cuisine, note, closed) values
  ('Dallas', 'Fort Worth', 'Work', 32.755, -97.331, null, null, null, false),
  ('Dallas', 'Inspirus', 'Work', 32.76, -97.349, 'Fort Worth', null, null, false);

insert into place (area, name, kind, latitude, longitude, town, cuisine, note, closed) values
  ('Oregon', 'Portland', 'Work', 45.523, -122.676, null, null, null, false),
  ('Oregon', 'Audix Corporation', 'Work', 45.31, -122.774, null, null, null, false);

insert into place (area, name, kind, latitude, longitude, town, cuisine, note, closed) values
  ('Chicago', 'Chicago', 'Work', 41.878, -87.63, null, null, null, false),
  ('Chicago', 'McCormick Place', 'Work', 41.851, -87.617, null, null, null, false);

insert into place (area, name, kind, latitude, longitude, town, cuisine, note, closed) values
  ('Las Vegas', 'Las Vegas', 'Work', 36.17, -115.14, null, null, null, false),
  ('Las Vegas', 'Las Vegas Convention Center', 'Work', 36.129, -115.149, null, null, null, false);

insert into place (area, name, kind, latitude, longitude, town, cuisine, note, closed) values
  ('Detroit', 'Detroit', 'Work', 42.331, -83.046, null, null, null, false),
  ('Detroit', 'Rochester Hills', 'Work', 42.658, -83.15, null, null, null, false),
  ('Detroit', 'FANUC America Corporation', 'Work', 42.649, -83.209, 'Rochester Hills', null, null, false),
  ('Detroit', 'Punchcraft Machining & Tooling', 'Work', 42.516, -83.067, null, null, null, false);

insert into place (area, name, kind, latitude, longitude, town, cuisine, note, closed) values
  ('Michigan', 'Traverse City', 'Work', 44.763, -85.621, null, null, null, false),
  ('Michigan', 'Skilled Manufacturing Inc.', 'Work', 44.739, -85.624, 'Traverse City', null, null, false);

insert into place (area, name, kind, latitude, longitude, town, cuisine, note, closed) values
  ('Kentucky', 'Louisville', 'Work', 38.253, -85.758, null, null, null, false),
  ('Kentucky', 'Top Worx Inc', 'Work', 38.157, -85.703, 'Louisville', null, null, false);

insert into place (area, name, kind, latitude, longitude, town, cuisine, note, closed) values
  ('Ohio', 'Hicksville', 'Work', 41.293, -84.762, null, null, null, false),
  ('Ohio', 'APT Manufacturing Solutions', 'Work', 41.308, -84.766, 'Hicksville', null, null, false);

insert into place (area, name, kind, latitude, longitude, town, cuisine, note, closed) values
  ('South Carolina', 'Beaufort', 'Work', 32.432, -80.67, null, null, null, false),
  ('South Carolina', 'Marine Corps Air Station Beaufort (Merritt Field)', 'Work', 32.476, -80.715, 'Beaufort', null, null, false);

insert into place (area, name, kind, latitude, longitude, town, cuisine, note, closed) values
  ('Florida Panhandle', 'Panama City Beach', 'Work', 30.177, -85.805, null, null, null, false),
  ('Florida Panhandle', 'Tyndall Air Force Base', 'Work', 30.08, -85.608, null, null, null, false);

insert into place (area, name, kind, latitude, longitude, town, cuisine, note, closed) values
  ('Alabama', 'Huntsville', 'Work', 34.73, -86.586, null, null, null, false),
  ('Alabama', 'Redstone Arsenal', 'Work', 34.695, -86.651, 'Huntsville', null, null, false);

insert into place (area, name, kind, latitude, longitude, town, cuisine, note, closed) values
  ('Pittsburgh', 'Pittsburgh', 'Work', 40.441, -79.996, null, null, null, false);

insert into place (area, name, kind, latitude, longitude, town, cuisine, note, closed) values
  ('West Virginia', 'Williamstown', 'Work', 39.401, -81.448, null, null, null, false),
  ('West Virginia', 'Army National Guard', 'Work', 39.352, -81.444, 'Williamstown', null, null, false);

insert into place (area, name, kind, latitude, longitude, town, cuisine, note, closed) values
  ('New York City', 'East Farmingdale', 'Work', 40.729, -73.417, null, null, null, false),
  ('New York City', 'Precipart', 'Work', 40.759, -73.403, 'East Farmingdale', null, null, false),
  ('New York City', 'Universal Robots USA, Inc.', 'Work', 40.73, -73.604, 'Garden City', null, null, false);

insert into place (area, name, kind, latitude, longitude, town, cuisine, note, closed) values
  ('New Mexico', 'Clovis', 'Work', 34.405, -103.205, null, null, null, false),
  ('New Mexico', 'Cannon Air Force Base', 'Work', 34.39, -103.318, 'Clovis', null, null, false);

insert into place (area, name, kind, latitude, longitude, town, cuisine, note, closed) values
  ('Minnesota', 'Elk River', 'Work', 45.338, -93.569, null, null, null, false),
  ('Minnesota', 'Metal Craft Machine & Engineering, Inc.', 'Work', 45.305, -93.617, 'Elk River', null, null, false);

insert into place (area, name, kind, latitude, longitude, town, cuisine, note, closed) values
  ('Atlanta', 'Atlanta', 'Work', 33.749, -84.388, null, null, null, false);

insert into place (area, name, kind, latitude, longitude, town, cuisine, note, closed) values
  ('Nashville', 'Hirebotics', 'Work', 36.086, -86.749, null, null, null, false);

insert into place (area, name, kind, latitude, longitude, town, cuisine, note, closed) values
  ('Fort Collins', 'Vectis Automation LLC', 'Work', 40.435, -104.986, 'Loveland', null, null, false);

insert into place (area, name, kind, latitude, longitude, town, cuisine, note, closed) values
  ('Alaska', 'Anchorage', 'Work', 61.218, -149.9, null, null, null, false),
  ('Alaska', 'Elmendorf Air Force Base', 'Work', 61.254, -149.811, 'Anchorage', null, null, false);

insert into place (area, name, kind, latitude, longitude, town, cuisine, note, closed) values
  ('Querétaro', 'Universal Robots', 'Work', 20.58, -100.363, null, null, null, false);

insert into place (area, name, kind, latitude, longitude, town, cuisine, note, closed) values
  ('Costa Rica', 'San José', 'Work', 9.928, -84.091, null, null, null, false),
  ('Costa Rica', 'Phillips', 'Work', 9.987, -84.279, null, null, null, false);

insert into place (area, name, kind, latitude, longitude, town, cuisine, note, closed) values
  ('Puerto Rico', 'Aguadilla', 'Work', 18.464, -67.126, null, null, null, false),
  ('Puerto Rico', 'Lufthansa Technik Puerto Rico', 'Work', 18.5, -67.127, 'Aguadilla', null, null, false);

insert into place (area, name, kind, latitude, longitude, town, cuisine, note, closed) values
  ('Odense', 'Universal Robots A/S', 'Work', 55.359, 10.477, 'Over Holluf', null, null, false),
  ('Odense', 'Universal Robots', 'Work', 55.341, 10.385, null, null, null, false);

insert into place (area, name, kind, latitude, longitude, town, cuisine, note, closed) values
  ('Milan', 'Milan', 'Work', 45.464, 9.19, null, null, null, false),
  ('Milan', 'Limbiate', 'Work', 45.6, 9.125, null, null, null, false);

insert into place (area, name, kind, latitude, longitude, town, cuisine, note, closed) values
  ('Piedmont', 'Piedmont', 'Work', 45.052, 7.515, null, null, null, false);

insert into place (area, name, kind, latitude, longitude, town, cuisine, note, closed) values
  ('Veneto', 'Romano d’Ezzelino', 'Work', 45.796, 11.758, null, null, null, false),
  ('Veneto', 'Dynamec S.R.L.', 'Work', 45.779, 11.777, 'Romano d’Ezzelino', null, null, false);

insert into place (area, name, kind, latitude, longitude, town, cuisine, note, closed) values
  ('Singapore', 'Singapore', 'Work', 1.352, 103.82, null, null, null, false);

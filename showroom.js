// ========================= MODEL & COLLECTION =========================
const Product = Backbone.Model.extend({
  defaults: {
    name: '',
    price: 0,
    imageUrl: '',
    description: ''
  }
});

const ProductList = Backbone.Collection.extend({
  model: Product
});

const products = new ProductList();

// ========================= VIEWS =========================

// Single car card in the showroom
const ShowroomItemView = Backbone.View.extend({
  tagName: 'div',
  className: 'col-md-4 mb-3',

  template: _.template(`
    <div class="card h-100">
      <% if (imageUrl) { %>
        <img src="<%- imageUrl %>" class="card-img-top" style="height:200px;object-fit:cover;">
      <% } else { %>
        <div class="card-img-top d-flex align-items-center justify-content-center bg-light"
             style="height:200px;">
          <span class="text-muted">No Image</span>
        </div>
      <% } %>
      <div class="card-body">
        <h5 class="card-title"><%- name %></h5>
        <p class="card-text mb-1"><strong>Price:</strong> $<%- price %></p>
        <p class="card-text"><%- description %></p>
        <button class="btn btn-sm btn-success buy-car">Buy</button>
      </div>
    </div>
  `),

  events: {
    'click .buy-car': 'buyCar'
  },

  initialize() {
    this.listenTo(this.model, 'change', this.render);
    this.listenTo(this.model, 'destroy', this.remove);
  },

  render() {
    this.$el.html(this.template(this.model.toJSON()));
    return this;
  },

  buyCar() {
    const name = prompt('Enter your name:');
    if (!name) return;

    const card = prompt('Enter your card details:');
    if (!card) return;

    const address = prompt('Enter your address:');
    if (!address) return;

    alert(
      'Purchase successful!\n\n' +
      'Name: ' + name + '\n' +
      'Car: ' + this.model.get('name') + '\n' +
      'Price: $' + this.model.get('price') + '\n' +
      'Address: ' + address
    );
  }
});

// List view for all cars in showroom
const ShowroomListView = Backbone.View.extend({
  el: '#showroom-list',

  initialize() {
    this.listenTo(this.collection, 'add', this.addOne);
    this.listenTo(this.collection, 'reset remove', this.render);
  },

  render() {
    this.$el.empty();
    this.collection.each(this.addOne, this);
  },

  addOne(product) {
    const view = new ShowroomItemView({ model: product });
    this.$el.append(view.render().el);
  }
});

// ========================= APP START =========================
$(function () {
  const showroomListView = new ShowroomListView({ collection: products });

  // Demo data (you can change imageUrl to real car images)
  products.add([
    {
      name: 'Toyota Supra',
      price: 55000,
      imageUrl: 'https://stimg.cardekho.com/images/carexteriorimages/930x620/Toyota/Supra/9574/1673950511987/front-left-side-47.jpg',
      description: 'Turbo sports car.'
    },
    {
      name: 'Honda Civic',
      price: 25000,
      imageUrl: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcT3mMqcRYCJDeEBVysy-BNQ07cXezqh7bf-LQ&s',
      description: 'Economical compact sedan.'
    },
    {
      name: 'Ford Mustang',
      price: 60000,
      imageUrl: 'https://media.ed.edmunds-media.com/ford/mustang/2026/oem/2026_ford_mustang_coupe_dark-horse_fq_oem_1_1280.jpg',
      description: 'Classic American muscle car.'
    }
  ]);

  showroomListView.render();
});

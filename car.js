// ========================= MODELS =========================
const Product = Backbone.Model.extend({
  defaults: {
    name: '',
    price: 0,
    imageUrl: '',
    description: ''
  }
});

const Client = Backbone.Model.extend({
  defaults: {
    name: '',
    cardDetails: '',
    address: ''
  }
});

// ========================= COLLECTIONS =========================
const ProductList = Backbone.Collection.extend({
  model: Product
});

const ClientList = Backbone.Collection.extend({
  model: Client
});

// Instantiate collections
const products = new ProductList();
const clients = new ClientList();

// ========================= VIEWS =========================
//
// 1) Admin product table (what you already had)
// 2) Client showroom cards (new)
// 3) Client table (admin)


// ---------- Product row view (Admin table) ----------
const ProductView = Backbone.View.extend({
  tagName: 'tr',
  template: _.template($('#product-row-template').html()),

  events: {
    'click .delete-product': 'deleteProduct',
    'click .edit-product': 'editProduct',
    'click .buy-product': 'buyProduct'
  },

  initialize() {
    this.listenTo(this.model, 'change', this.render);
    this.listenTo(this.model, 'destroy', this.remove);
  },

  render() {
    this.$el.html(this.template(this.model.toJSON()));
    return this;
  },

  deleteProduct() {
    if (confirm('Delete this car?')) {
      this.model.destroy();
    }
  },

  editProduct() {
    $('#product-id').val(this.model.cid);
    $('#product-name').val(this.model.get('name'));
    $('#product-price').val(this.model.get('price'));
    $('#product-image').val(this.model.get('imageUrl'));
    $('#product-description').val(this.model.get('description'));
    $('#product-form-title').text('Edit Car');
  },

  buyProduct() {
    triggerPurchase(this.model);
  }
});

// ---------- Product list view (Admin table) ----------
const ProductListView = Backbone.View.extend({
  el: '#product-list',

  initialize() {
    this.listenTo(this.collection, 'add', this.addOne);
    this.listenTo(this.collection, 'reset remove', this.render);
  },

  render() {
    this.$el.empty();
    this.collection.each(this.addOne, this);
  },

  addOne(product) {
    const view = new ProductView({ model: product });
    this.$el.append(view.render().el);
  }
});


// ---------- Showroom item view (Client-facing cards) ----------
const ShowroomItemView = Backbone.View.extend({
  tagName: 'div',
  className: 'col-md-4 mb-3',

  template: _.template(`
    <div class="card h-100">
      <% if (imageUrl) { %>
        <img src="<%- imageUrl %>" class="card-img-top" style="height:180px;object-fit:cover;">
      <% } else { %>
        <div class="card-img-top d-flex align-items-center justify-content-center bg-light" 
             style="height:180px;">
          <span class="text-muted">No Image</span>
        </div>
      <% } %>
      <div class="card-body">
        <h5 class="card-title"><%- name %></h5>
        <p class="card-text mb-1"><strong>Price:</strong> $<%- price %></p>
        <p class="card-text"><%- description %></p>
        <button class="btn btn-sm btn-success buy-from-showroom">Buy</button>
      </div>
    </div>
  `),

  events: {
    'click .buy-from-showroom': 'buyFromShowroom'
  },

  initialize() {
    this.listenTo(this.model, 'change', this.render);
    this.listenTo(this.model, 'destroy', this.remove);
  },

  render() {
    this.$el.html(this.template(this.model.toJSON()));
    return this;
  },

  buyFromShowroom() {
    triggerPurchase(this.model);
  }
});

// ---------- Showroom list view ----------
const ShowroomListView = Backbone.View.extend({
  el: '#showroom-list',   // make sure this exists in index.html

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


// ---------- Client row view ----------
const ClientView = Backbone.View.extend({
  tagName: 'tr',
  template: _.template($('#client-row-template').html()),

  events: {
    'click .edit-client': 'editClient',
    'click .delete-client': 'deleteClient'
  },

  initialize() {
    this.listenTo(this.model, 'change', this.render);
    this.listenTo(this.model, 'destroy', this.remove);
  },

  render() {
    this.$el.html(this.template(this.model.toJSON()));
    return this;
  },

  editClient() {
    $('#client-id').val(this.model.cid);
    $('#client-name').val(this.model.get('name'));
    $('#client-card').val(this.model.get('cardDetails'));
    $('#client-address').val(this.model.get('address'));
    $('#client-form-title').text('Edit Client');
  },

  deleteClient() {
    if (confirm('Delete this client?')) {
      this.model.destroy();
    }
  }
});

// ---------- Client list view ----------
const ClientListView = Backbone.View.extend({
  el: '#client-list',

  initialize() {
    this.listenTo(this.collection, 'add', this.addOne);
    this.listenTo(this.collection, 'reset remove', this.render);
  },

  render() {
    this.$el.empty();
    this.collection.each(this.addOne, this);
  },

  addOne(client) {
    const view = new ClientView({ model: client });
    this.$el.append(view.render().el);
  }
});


// ========================= SHARED BUY LOGIC =========================
function triggerPurchase(productModel) {
  if (clients.length === 0) {
    alert('No clients available. Please add a client first.');
    return;
  }

  let msg = 'Select a client:\n';
  clients.each((client, index) => {
    msg += `${index + 1}. ${client.get('name')}\n`;
  });

  const choice = prompt(msg);
  const index = parseInt(choice) - 1;

  if (index >= 0 && index < clients.length) {
    const client = clients.at(index);
    alert(
      `Purchase successful!\n\n` +
      `Client: ${client.get('name')}\n` +
      `Car: ${productModel.get('name')}\n` +
      `Price: $${productModel.get('price')}`
    );
  } else if (choice !== null) {
    alert('Invalid selection');
  }
}


// ========================= APP START =========================
$(function () {
  const productListView = new ProductListView({ collection: products });
  const clientListView = new ClientListView({ collection: clients });
  const showroomListView = new ShowroomListView({ collection: products });

  // Demo data
  products.add([
    { name: 'Toyota Supra', price: 55000, imageUrl: 'https://via.placeholder.com/300x180?text=Supra', description: 'Turbo sports car' },
    { name: 'Honda Civic', price: 25000, imageUrl: 'https://via.placeholder.com/300x180?text=Civic', description: 'Economical compact car' }
  ]);

  clients.add([
    { name: 'Juan Dela Cruz', cardDetails: '1111-2222-3333-4444', address: 'Cebu City' }
  ]);

  productListView.render();
  clientListView.render();
  showroomListView.render();

  // PRODUCT FORM
  $('#product-form').submit(function (e) {
    e.preventDefault();

    const cid = $('#product-id').val();
    const data = {
      name: $('#product-name').val(),
      price: parseFloat($('#product-price').val()),
      imageUrl: $('#product-image').val(),
      description: $('#product-description').val()
    };

    if (cid) {
      products.get(cid).set(data);
    } else {
      products.add(data);
    }

    this.reset();
    $('#product-id').val('');
    $('#product-form-title').text('Add New Car');
  });

  $('#product-form-cancel').click(function () {
    $('#product-form')[0].reset();
    $('#product-id').val('');
    $('#product-form-title').text('Add New Car');
  });

  // CLIENT FORM
  $('#client-form').submit(function (e) {
    e.preventDefault();

    const cid = $('#client-id').val();
    const data = {
      name: $('#client-name').val(),
      cardDetails: $('#client-card').val(),
      address: $('#client-address').val()
    };

    if (cid) {
      clients.get(cid).set(data);
    } else {
      clients.add(data);
    }

    this.reset();
    $('#client-id').val('');
    $('#client-form-title').text('Add New Client');
  });

  $('#client-form-cancel').click(function () {
    $('#client-form')[0].reset();
    $('#client-id').val('');
    $('#client-form-title').text('Add New Client');
  });
});

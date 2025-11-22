// ==================== MODELS & COLLECTIONS ====================

var Product = Backbone.Model.extend({
  defaults: {
    name: '',
    price: 0,
    imageUrl: '',
    description: ''
  }
});

var Client = Backbone.Model.extend({
  defaults: {
    name: '',
    cardDetails: '',
    address: ''
  }
});

var ProductsCollection = Backbone.Collection.extend({
  model: Product
});

var ClientsCollection = Backbone.Collection.extend({
  model: Client
});

// ==================== ROW VIEWS ====================

var ProductRowView = Backbone.View.extend({
  tagName: 'tr',
  template: _.template($('#product-row-template').html()),

  events: {
    'click .edit-product': 'onEdit',
    'click .delete-product': 'onDelete',
    'click .buy-product': 'onBuy'
  },

  initialize: function () {
    this.listenTo(this.model, 'change', this.render);
  },

  render: function () {
    this.$el.html(this.template(this.model.toJSON()));
    return this;
  },

  onEdit: function () {
    this.trigger('edit:product', this.model);
  },

  onDelete: function () {
    this.model.collection.remove(this.model);
    this.remove();
  },

  onBuy: function () {
    alert('Buying: ' + this.model.get('name'));
  }
});

var ClientRowView = Backbone.View.extend({
  tagName: 'tr',
  template: _.template($('#client-row-template').html()),

  events: {
    'click .edit-client': 'onEdit',
    'click .delete-client': 'onDelete'
  },

  initialize: function () {
    this.listenTo(this.model, 'change', this.render);
  },

  render: function () {
    this.$el.html(this.template(this.model.toJSON()));
    return this;
  },

  onEdit: function () {
    this.trigger('edit:client', this.model);
  },

  onDelete: function () {
    this.model.collection.remove(this.model);
    this.remove();
  }
});

// ==================== MAIN ADMIN VIEW ====================

var AdminView = Backbone.View.extend({
  el: '.container',

  events: {
    // products
    'submit #product-form': 'onSubmitProduct',
    'click #product-form-cancel': 'onCancelProduct',

    // clients
    'submit #client-form': 'onSubmitClient',
    'click #client-form-cancel': 'onCancelClient'
  },

  initialize: function () {
    // collections
    this.products = new ProductsCollection();
    this.clients  = new ClientsCollection();

    // cache DOM
    this.$productList   = this.$('#product-list');
    this.$productTitle  = this.$('#product-form-title');
    this.$productId     = this.$('#product-id');
    this.$productName   = this.$('#product-name');
    this.$productPrice  = this.$('#product-price');
    this.$productImage  = this.$('#product-image');
    this.$productDesc   = this.$('#product-description');

    this.$clientList    = this.$('#client-list');
    this.$clientTitle   = this.$('#client-form-title');
    this.$clientId      = this.$('#client-id');
    this.$clientName    = this.$('#client-name');
    this.$clientCard    = this.$('#client-card');
    this.$clientAddress = this.$('#client-address');

    // listen to collections
    this.listenTo(this.products, 'add', this.addOneProduct);
    this.listenTo(this.clients,  'add', this.addOneClient);

    // (optional) seed with demo data
    this.seedData();
  },

  // ========== PRODUCTS ==========

  addOneProduct: function (product) {
    var rowView = new ProductRowView({ model: product });
    this.listenTo(rowView, 'edit:product', this.fillProductForm);
    this.$productList.append(rowView.render().el);
  },

  fillProductForm: function (product) {
    this.$productTitle.text('Edit Car');
    this.$productId.val(product.cid);
    this.$productName.val(product.get('name'));
    this.$productPrice.val(product.get('price'));
    this.$productImage.val(product.get('imageUrl'));
    this.$productDesc.val(product.get('description'));
  },

  onSubmitProduct: function (e) {
    e.preventDefault(); // IMPORTANT

    var cid = this.$productId.val();
    var data = {
      name: this.$productName.val(),
      price: parseFloat(this.$productPrice.val() || 0),
      imageUrl: this.$productImage.val(),
      description: this.$productDesc.val()
    };

    if (cid) {
      // edit existing
      var existing = this.products.get(cid);
      if (existing) existing.set(data);
    } else {
      // add new
      this.products.add(data);
    }

    this.resetProductForm();
  },

  onCancelProduct: function () {
    this.resetProductForm();
  },

  resetProductForm: function () {
    this.$productTitle.text('Add New Car');
    this.$productId.val('');
    this.$productName.val('');
    this.$productPrice.val('');
    this.$productImage.val('');
    this.$productDesc.val('');
  },

  // ========== CLIENTS ==========

  addOneClient: function (client) {
    var rowView = new ClientRowView({ model: client });
    this.listenTo(rowView, 'edit:client', this.fillClientForm);
    this.$clientList.append(rowView.render().el);
  },

  fillClientForm: function (client) {
    this.$clientTitle.text('Edit Client');
    this.$clientId.val(client.cid);
    this.$clientName.val(client.get('name'));
    this.$clientCard.val(client.get('cardDetails'));
    this.$clientAddress.val(client.get('address'));
  },

  onSubmitClient: function (e) {
    e.preventDefault(); // <<<<<< THIS IS CRUCIAL

    var cid = this.$clientId.val();
    var data = {
      name: this.$clientName.val(),
      cardDetails: this.$clientCard.val(),
      address: this.$clientAddress.val()
    };

    if (cid) {
      // update existing client
      var existing = this.clients.get(cid);
      if (existing) existing.set(data);
    } else {
      // add new client
      this.clients.add(data);
    }

    this.resetClientForm();
  },

  onCancelClient: function () {
    this.resetClientForm();
  },

  resetClientForm: function () {
    this.$clientTitle.text('Add New Client');
    this.$clientId.val('');
    this.$clientName.val('');
    this.$clientCard.val('');
    this.$clientAddress.val('');
  },

  // ========== DEMO DATA (optional) ==========

  seedData: function () {
    this.products.add([
      {
        name: 'Toyota Supra',
        price: 55000,
        imageUrl: 'https://via.placeholder.com/150x100?text=Supra',
        description: 'Sporty coupe'
      }
    ]);

    this.clients.add([
      {
        name: 'John Doe',
        cardDetails: '**** **** **** 1234',
        address: '123 Main St'
      }
    ]);
  }
});

// ==================== INIT ====================

$(function () {
  new AdminView();
});

export default function About() {
  return (
    <div className="max-w-4xl mx-auto space-y-8">
      {/* Page Header */}
      <div className="text-center">
        <h1 className="text-4xl font-bold text-gray-900 mb-4">About Red Rwanda</h1>
        <p className="text-xl text-gray-600">
          Building the future of digital innovation in Rwanda
        </p>
      </div>

      {/* Mission Section */}
      <section className="bg-white rounded-lg shadow-md p-8">
        <h2 className="text-2xl font-semibold text-gray-900 mb-4">Our Mission</h2>
        <p className="text-gray-700 leading-relaxed">
          Red Rwanda is dedicated to empowering individuals and businesses through
          cutting-edge technology solutions. We believe in the transformative power
          of digital innovation to drive economic growth and improve lives across
          the nation.
        </p>
      </section>

      {/* Values Section */}
      <section className="bg-white rounded-lg shadow-md p-8">
        <h2 className="text-2xl font-semibold text-gray-900 mb-6">Our Values</h2>
        <div className="grid md:grid-cols-2 gap-6">
          <div>
            <h3 className="text-lg font-semibold text-red-600 mb-2">Innovation</h3>
            <p className="text-gray-700">
              We constantly push boundaries to deliver innovative solutions that
              meet the evolving needs of our community.
            </p>
          </div>
          <div>
            <h3 className="text-lg font-semibold text-red-600 mb-2">Integrity</h3>
            <p className="text-gray-700">
              We operate with transparency and honesty in all our interactions,
              building trust with every engagement.
            </p>
          </div>
          <div>
            <h3 className="text-lg font-semibold text-red-600 mb-2">Excellence</h3>
            <p className="text-gray-700">
              We strive for excellence in everything we do, from product development
              to customer service.
            </p>
          </div>
          <div>
            <h3 className="text-lg font-semibold text-red-600 mb-2">Community</h3>
            <p className="text-gray-700">
              We believe in the power of community and work together to create
              positive impact across Rwanda.
            </p>
          </div>
        </div>
      </section>

      {/* Team Section */}
      <section className="bg-white rounded-lg shadow-md p-8">
        <h2 className="text-2xl font-semibold text-gray-900 mb-4">Our Team</h2>
        <p className="text-gray-700 leading-relaxed">
          Our diverse team of passionate professionals brings together expertise in
          technology, business, and community development. Together, we're committed
          to making Red Rwanda the leading platform for digital transformation in
          East Africa.
        </p>
      </section>

      {/* Contact CTA */}
      <section className="text-center bg-red-50 rounded-lg p-8">
        <h2 className="text-2xl font-semibold text-gray-900 mb-4">Get in Touch</h2>
        <p className="text-gray-700 mb-6">
          Have questions or want to learn more? We'd love to hear from you.
        </p>
        <button className="bg-red-600 text-white px-8 py-3 rounded-lg font-semibold hover:bg-red-700 transition-colors">
          Contact Us
        </button>
      </section>
    </div>
  );
}

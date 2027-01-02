# 이어서 쓴 이미지를 슬라이드 쇼로 변환함.
#
#   ![](/images/a.webp)
#   *첫째 그림의 캡션 (생략 가능)*
#   ![](/images/b.webp)
#   {: .slides title="전체 설명"}
#
# - 옵션(생략 가능): title, interval(자동 재생 간격 ms), speed(ms), type(loop/slide/fade)
# - 앞 문단과는 빈 줄로 띄우고, 이미지부터 {: .slides}까지는 빈 줄 없이 이어서 써야 함.
# - 캡션이 아닌 글이 섞여 있으면 변환하지 않고 빌드할 때 경고를 표시함.
# - 대체 텍스트가 비어 있거나 "image"이면 캡션을 대신 넣음.
# - 모양은 _sass/bluenlive/_slides.scss, 동작은 _includes/scripts.html에 있음.
require 'cgi'
require 'fastimage'

module Slides
  BLOCK = %r{<p\b([^>]*\bclass="(?:[^"]*\s)?slides(?:\s[^"]*)?"[^>]*)>(.*?)</p>}m
  IMAGE = %r{(?:<a\b[^>]*>\s*)?<img\b[^>]*>(?:\s*</a>)?}m
  CAPTION = %r{\A<em>(.*)</em>\z}m
  TYPES = %w[loop slide fade].freeze

  def self.convert(doc)
    doc.content = doc.content.gsub(BLOCK) do |original|
      options = Regexp.last_match(1)
      body = Regexp.last_match(2)
      build(doc, options, body) || original
    end
  end

  def self.build(doc, options, body)
    images = body.scan(IMAGE)
    return if images.empty?

    # split의 첫 조각은 첫 이미지보다 앞에 있는 내용
    lead, *rests = body.split(IMAGE, -1)
    return skip(doc, lead) unless clean(lead).empty?

    captions = rests.map do |rest|
      text = clean(rest)
      next if text.empty?

      caption_of(text) || (return skip(doc, text))
    end
    slides = images.zip(captions).map { |image, caption| slide(image, caption) }

    title = attribute(options, 'title').to_s.strip
    type = attribute(options, 'type')
    type = 'loop' unless TYPES.include?(type)
    speed = attribute(options, 'speed').to_i
    speed = 400 unless speed.positive?
    interval = [attribute(options, 'interval').to_i, 0].max

    label = title.empty? ? '슬라이드 쇼' : title
    html = +%(<div class="slides-box" style="#{frame_style(doc, images)}">)
    html << %(<section class="splide" aria-label="#{label}" data-s-type="#{type}" data-s-speed="#{speed}" data-s-interval="#{interval}">)
    html << %(<div class="splide__track"><ul class="splide__list">#{slides.join}</ul></div></section>)
    html << %(<em class="slides-title">#{title}</em>) unless title.empty?
    html << '</div>'
  end

  def self.slide(image, caption)
    image = ImageAlt.fill(image, caption) if caption
    html = +%(<li class="splide__slide"><div class="slides-frame">#{image}</div>)
    html << %(<em class="slides-caption">#{caption.strip}</em>) if caption
    html << '</li>'
  end

  # 틀의 비율은 가장 세로로 긴 이미지의 비율(가로/세로)을, 최대 높이는 가장 높은 이미지의 높이를 사용함.
  # 그래서 단일 이미지로 넣었을 때와 같은 크기로 보임.
  def self.frame_style(doc, images)
    sizes = images.filter_map do |image|
      src = CGI.unescapeHTML(image[/\bsrc="([^"]+)"/, 1].to_s)
      next unless src.start_with?('/') && !src.start_with?('//')

      path = File.join(doc.site.source, Addressable::URI.unencode(src))
      size = FastImage.size(path) if File.file?(path)
      size if size && size.min.positive?
    end
    return '--slides-ratio: 1.5' if sizes.empty?

    ratio = sizes.map { |width, height| width.fdiv(height) }.min.round(4)
    "--slides-ratio: #{ratio}; --slides-max-height: #{sizes.map(&:last).max}px"
  end

  def self.attribute(options, name)
    options[/(?:\A|\s)#{name}="([^"]*)"/, 1]
  end

  # 전체가 하나의 *...*일 때만 캡션으로 봄 (*...*가 두 줄이면 캡션이 아님)
  def self.caption_of(text)
    caption = text[CAPTION, 1]
    return if caption.nil? || caption.strip.empty?

    depth = 0
    caption.scan(%r{<(/?)em>}) do |(close)|
      depth += close.empty? ? 1 : -1
      return nil if depth.negative?
    end
    caption
  end

  def self.clean(text)
    text.gsub(%r{<br\s*/?>}, '').strip
  end

  # 캡션이 아닌 글이 섞여 있으면 변환하지 않고 원래대로 보여 줌.
  def self.skip(doc, text)
    text = text.gsub(/<[^>]+>/, '').strip[0, 60]
    Jekyll.logger.warn 'Slides:', "#{doc.relative_path}: 캡션이 아닌 글이 있어 변환하지 않음: #{text}"
    nil
  end
end

# image_optimizer.rb보다 먼저 실행해서 이미지 크기 등은 그쪽에서 처리하게 함.
Jekyll::Hooks.register :documents, :post_convert, priority: :high do |doc|
  next unless doc.extname == '.md' && doc.content.include?('slides')

  Slides.convert(doc)
end

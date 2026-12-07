# 홈 화면(_layouts/magazine.html)에 필요한 데이터를 준비함
# - 첫 화면(/)에만 magazine 레이아웃을 적용함. /page2/ 이후의 목록은 기존 home 레이아웃을 그대로 사용함
# - _data/home.yml의 프로그램별로 최신 글을 찾아 버전과 다운로드 파일을 알아냄
# - navigation.yml에서 zone이 지정되지 않은 카테고리의 글을 모음 ("그 밖의 글")
require 'cgi'

module HomePage
  class Generator < Jekyll::Generator
    priority :low

    def generate(site)
      home = site.pages.find { |page| page.url == '/' }
      return unless home

      home.data['layout'] = 'magazine'

      posts = site.posts.docs.sort_by(&:date).reverse
      site.data['home_programs'] = programs(site, posts)
      site.data['home_rest'] = rest(site, posts)
    end

    private

    def programs(site, posts)
      (site.data.dig('home', 'programs') || []).filter_map do |item|
        pattern = Regexp.new(item['match'])
        post = posts.find { |doc| doc.data['title'].to_s.match?(pattern) }

        unless post
          Jekyll.logger.warn 'Home:', "'#{item['name']}' 프로그램의 글을 찾지 못함 (_data/home.yml)"
          next
        end

        title = post.data['title']
        box = post.content.scan(/\{%-?\s*include bnl_download-box\.html(.*?)-?%\}/m).flatten
                  .find { |args| !args.match?(/\bdisabled=/) }.to_s

        item.merge(
          'post' => post,
          'version' => title[/\br\d{4,}\b/] || title[/\d+\.\d+/],
          'file' => box[/\bfile="([^"]+)"/, 1],
          'password' => box[/\bpassword="([^"]+)"/, 1]
        )
      end
    end

    def rest(site, posts)
      groups = site.data.dig('navigation', 'sidebar-category') || []
      mapped = groups.flat_map { |group| group['children'] || [] }
                     .select { |child| child['zone'] }
                     .map { |child| child['category'] }
      posts.select { |doc| (doc.data['categories'] & mapped).empty? }
    end
  end

  module Filters
    # 글 본문(HTML)의 문단들에서 요약문을 만듦
    def home_summary(input, length = 170)
      text = +''
      strip_math(input).scan(%r{<p\b[^>]*>(.*?)</p>}m) do |(html)|
        line = html.gsub(%r{<sup\b.*?</sup>}m, '').gsub(/<br[^>]*>/, ' ').gsub(/<[^>]*>/, '').gsub(/:{3,4}/, '')
        line = CGI.unescapeHTML(line).gsub(/\s+/, ' ').strip
        text << ' ' << line unless line.empty?
        break if text.size > length
      end
      text.strip!
      text = "#{text[0, length].sub(/\s+\S*\z/, '')}…" if text.size > length
      CGI.escapeHTML(text)
    end
  end
end

Liquid::Template.register_filter(HomePage::Filters)
